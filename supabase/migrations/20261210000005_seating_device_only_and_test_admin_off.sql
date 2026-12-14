-- Sécurité plan de salle (audit S2/S3/S4) :
--  * une place ne peut être prise/consultée QUE depuis l'appareil qui a récupéré l'invitation
--    (le numéro WhatsApp seul ne suffit plus : il est facile à deviner) ;
--  * les noms des autres invités ne sont plus exposés publiquement (« Occupée »).

CREATE OR REPLACE FUNCTION public.seating_claim_is_mine(
  p_claim_device TEXT,
  p_invite_device TEXT,
  p_invite_phone TEXT,
  p_device TEXT,
  p_phone TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_device IS NOT NULL AND (p_claim_device = p_device OR p_invite_device = p_device);
$$;
REVOKE ALL ON FUNCTION public.seating_claim_is_mine(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.get_public_event_seating(
  p_event_key TEXT,
  p_access_code TEXT DEFAULT NULL,
  p_device_id TEXT DEFAULT NULL,
  p_whatsapp TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_cfg JSONB;
  v_seats JSONB := '[]'::jsonb;
  v_occupied JSONB := '[]'::jsonb;
  v_mine JSONB := NULL;
  v_code TEXT := lower(trim(COALESCE(p_access_code, '')));
  v_device TEXT := nullif(trim(COALESCE(p_device_id, '')), '');
  v_phone TEXT := regexp_replace(COALESCE(p_whatsapp, ''), '\D', '', 'g');
BEGIN
  SELECT * INTO v_event
  FROM public.events
  WHERE id::TEXT = p_event_key OR slug = p_event_key
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'event_not_found');
  END IF;

  v_cfg := COALESCE(v_event.seating_config, '{}'::jsonb);
  IF NOT public.seating_option_is_live(v_cfg) THEN
    RETURN jsonb_build_object('ok', TRUE, 'active', FALSE, 'seats', '[]'::jsonb, 'occupied', '[]'::jsonb);
  END IF;

  v_seats := COALESCE(v_cfg->'guestSeats', '[]'::jsonb);
  IF v_code = '' AND v_device IS NOT NULL THEN
    SELECT lower(COALESCE(i.access_type_code, ''))
    INTO v_code
    FROM public.invitations i
    WHERE i.event_id = v_event.id
      AND i.status NOT IN ('cancelled', 'expired')
      AND (
        v_device IS NOT NULL AND i.claimed_device_id = v_device
      )
    ORDER BY i.claimed_at DESC NULLS LAST
    LIMIT 1;
    v_code := COALESCE(v_code, '');
  END IF;
  IF v_code <> '' THEN
    SELECT COALESCE(jsonb_agg(s), '[]'::jsonb)
    INTO v_seats
    FROM jsonb_array_elements(v_seats) s
    WHERE lower(COALESCE(s->>'accessCode', '')) = v_code;
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'seatId', c.seat_id,
    'tableLabel', c.table_label,
    'seatNumber', c.seat_number,
    'accessCode', c.access_code,
    'guestName', CASE
      WHEN public.seating_claim_is_mine(c.device_id, i.claimed_device_id, i.guest_phone, v_device, v_phone) THEN c.guest_name
      ELSE 'Occupée'
    END,
    'mine', public.seating_claim_is_mine(c.device_id, i.claimed_device_id, i.guest_phone, v_device, v_phone)
  )), '[]'::jsonb)
  INTO v_occupied
  FROM public.event_seat_claims c
  LEFT JOIN public.invitations i ON i.id = c.invitation_id
  WHERE c.event_id = v_event.id
    AND (v_code = '' OR lower(c.access_code) = v_code);

  IF v_device IS NOT NULL THEN
    SELECT jsonb_build_object(
      'seatId', c.seat_id,
      'tableLabel', c.table_label,
      'seatNumber', c.seat_number,
      'accessCode', c.access_code,
      'guestName', c.guest_name
    )
    INTO v_mine
    FROM public.event_seat_claims c
    LEFT JOIN public.invitations i ON i.id = c.invitation_id
    WHERE c.event_id = v_event.id
      AND public.seating_claim_is_mine(c.device_id, i.claimed_device_id, i.guest_phone, v_device, v_phone)
    LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'active', TRUE,
    'eventId', v_event.id,
    'seats', COALESCE(v_seats, '[]'::jsonb),
    'occupied', COALESCE(v_occupied, '[]'::jsonb),
    'mine', v_mine
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.get_public_event_seating(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.claim_event_seat(
  p_event_key TEXT,
  p_secret_code TEXT,
  p_device_id TEXT,
  p_seat_id TEXT,
  p_whatsapp TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_cfg JSONB;
  v_inv public.invitations%ROWTYPE;
  v_seat JSONB;
  v_access TEXT;
  v_existing public.event_seat_claims%ROWTYPE;
  v_name TEXT;
BEGIN
  IF p_device_id IS NULL OR length(trim(p_device_id)) < 4 THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'device_required');
  END IF;
  IF p_seat_id IS NULL OR length(trim(p_seat_id)) < 1 THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_required');
  END IF;

  SELECT * INTO v_event
  FROM public.events
  WHERE id::TEXT = p_event_key OR slug = p_event_key
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'event_not_found');
  END IF;

  v_cfg := COALESCE(v_event.seating_config, '{}'::jsonb);
  IF NOT public.seating_option_is_live(v_cfg) THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seating_inactive');
  END IF;

  -- Retrouve l’invitation déjà claimée sur cet appareil (ou via WhatsApp).
  SELECT * INTO v_inv
  FROM public.invitations i
  WHERE i.event_id = v_event.id
    AND (
      i.claimed_device_id = p_device_id
      AND (p_whatsapp IS NULL OR length(regexp_replace(p_whatsapp, '\D', '', 'g')) < 8
           OR regexp_replace(COALESCE(i.guest_phone, ''), '\D', '', 'g') = regexp_replace(p_whatsapp, '\D', '', 'g'))
    )
  ORDER BY i.accepted_at DESC NULLS LAST, i.created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'invitation_not_found');
  END IF;

  v_access := lower(COALESCE(v_inv.access_type_code, 'standard'));
  v_name := COALESCE(NULLIF(trim(v_inv.guest_name), ''), 'Invité');

  SELECT s INTO v_seat
  FROM jsonb_array_elements(COALESCE(v_cfg->'guestSeats', '[]'::jsonb)) s
  WHERE s->>'id' = p_seat_id
  LIMIT 1;

  IF v_seat IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_unknown');
  END IF;

  IF lower(COALESCE(v_seat->>'accessCode', '')) <> v_access THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'wrong_zone');
  END IF;

  -- Déjà une place pour cette invitation / appareil → libérer avant de reprendre.
  DELETE FROM public.event_seat_claims
  WHERE event_id = v_event.id
    AND (invitation_id = v_inv.id OR device_id = p_device_id);

  BEGIN
    INSERT INTO public.event_seat_claims (
      event_id, seat_id, table_label, seat_number, access_code,
      invitation_id, guest_name, device_id
    ) VALUES (
      v_event.id,
      p_seat_id,
      NULLIF(v_seat->>'tableLabel', ''),
      NULLIF(v_seat->>'number', '')::INTEGER,
      v_access,
      v_inv.id,
      v_name,
      p_device_id
    )
    RETURNING * INTO v_existing;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_taken');
  END;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'seatId', v_existing.seat_id,
    'tableLabel', v_existing.table_label,
    'seatNumber', v_existing.seat_number,
    'accessCode', v_existing.access_code,
    'guestName', v_existing.guest_name
  );
END;
$$;
REVOKE ALL ON FUNCTION public.claim_event_seat(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_event_seat(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- Compte de test (audit S1) : son mot de passe figure dans le code de l'app,
-- il ne doit donc jamais avoir le rôle administrateur en production.
DO $$
DECLARE v_uid UUID;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE lower(email) = 'organisateur@invora.test';
  IF v_uid IS NOT NULL THEN
    DELETE FROM public.user_roles WHERE user_id = v_uid AND role::TEXT = 'admin';
    UPDATE public.profiles SET primary_role = 'organisateur' WHERE id = v_uid AND primary_role::TEXT = 'admin';
  END IF;
END $$;
