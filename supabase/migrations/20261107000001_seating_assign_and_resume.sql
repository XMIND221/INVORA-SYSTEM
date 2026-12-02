-- Plan de salle : visible dès qu’il est payé et qu’il y a des places,
-- placement par l’organisateur, reprise du lien invité.

CREATE OR REPLACE FUNCTION public.seating_option_is_live(p_cfg JSONB)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT COALESCE(p_cfg->'option'->>'choice', '') = 'selected'
    AND COALESCE(p_cfg->'option'->>'paymentStatus', '') = 'confirmed'
    AND (
      COALESCE((p_cfg->'option'->>'configured')::BOOLEAN, FALSE) = TRUE
      OR (
        jsonb_typeof(p_cfg->'guestSeats') = 'array'
        AND jsonb_array_length(p_cfg->'guestSeats') > 0
      )
    );
$$;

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
  SELECT (p_device IS NOT NULL AND (p_claim_device = p_device OR p_invite_device = p_device))
    OR (
      length(COALESCE(p_phone, '')) >= 8
      AND regexp_replace(COALESCE(p_invite_phone, ''), '\D', '', 'g') = p_phone
    );
$$;

DROP FUNCTION IF EXISTS public.get_public_event_seating(TEXT, TEXT, TEXT);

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
  IF v_code = '' AND (v_device IS NOT NULL OR length(v_phone) >= 8) THEN
    SELECT lower(COALESCE(i.access_type_code, ''))
    INTO v_code
    FROM public.invitations i
    WHERE i.event_id = v_event.id
      AND i.status NOT IN ('cancelled', 'expired')
      AND (
        (v_device IS NOT NULL AND i.claimed_device_id = v_device)
        OR (length(v_phone) >= 8 AND regexp_replace(COALESCE(i.guest_phone, ''), '\D', '', 'g') = v_phone)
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
      WHEN c.guest_name IS NULL OR length(trim(c.guest_name)) = 0 THEN 'Occupée'
      ELSE split_part(trim(c.guest_name), ' ', 1)
    END,
    'mine', public.seating_claim_is_mine(c.device_id, i.claimed_device_id, i.guest_phone, v_device, v_phone)
  )), '[]'::jsonb)
  INTO v_occupied
  FROM public.event_seat_claims c
  LEFT JOIN public.invitations i ON i.id = c.invitation_id
  WHERE c.event_id = v_event.id
    AND (v_code = '' OR lower(c.access_code) = v_code);

  IF v_device IS NOT NULL OR length(v_phone) >= 8 THEN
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

CREATE OR REPLACE FUNCTION public.assign_event_seat(
  p_event_id UUID,
  p_invitation_id UUID,
  p_seat_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_owner UUID;
  v_cfg JSONB;
  v_inv public.invitations%ROWTYPE;
  v_seat JSONB;
  v_access TEXT;
  v_existing public.event_seat_claims%ROWTYPE;
  v_name TEXT;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_authenticated');
  END IF;
  IF p_seat_id IS NULL OR length(trim(p_seat_id)) < 1 THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'seat_required');
  END IF;

  SELECT organizer_id, seating_config INTO v_owner, v_cfg
  FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'event_not_found');
  END IF;
  IF v_owner <> v_user THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_event_owner');
  END IF;

  SELECT * INTO v_inv
  FROM public.invitations
  WHERE id = p_invitation_id AND event_id = p_event_id;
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

  BEGIN
    DELETE FROM public.event_seat_claims
    WHERE event_id = p_event_id
      AND (invitation_id = v_inv.id OR seat_id = p_seat_id);

    INSERT INTO public.event_seat_claims (
      event_id, seat_id, table_label, seat_number, access_code,
      invitation_id, guest_name, device_id
    ) VALUES (
      p_event_id,
      p_seat_id,
      NULLIF(v_seat->>'tableLabel', ''),
      NULLIF(v_seat->>'number', '')::INTEGER,
      v_access,
      v_inv.id,
      v_name,
      v_inv.claimed_device_id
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
    'guestName', v_existing.guest_name
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.resume_guest_claim(
  p_event_key TEXT,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_inv public.invitations%ROWTYPE;
  v_device TEXT := nullif(trim(COALESCE(p_device_id, '')), '');
BEGIN
  IF v_device IS NULL OR length(v_device) < 8 THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'device_required');
  END IF;

  SELECT * INTO v_event
  FROM public.events
  WHERE id::TEXT = p_event_key OR slug = p_event_key
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'event_not_found');
  END IF;

  SELECT * INTO v_inv
  FROM public.invitations
  WHERE event_id = v_event.id
    AND claimed_device_id = v_device
    AND status NOT IN ('cancelled', 'expired')
  ORDER BY claimed_at DESC NULLS LAST
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'reason', 'not_claimed');
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'reference', COALESCE(NULLIF(trim(v_inv.unique_code), ''), v_inv.token),
    'accessTypeCode', COALESCE(v_inv.access_type_code, 'standard'),
    'firstName', COALESCE(NULLIF(trim(v_inv.guest_first_name), ''), NULLIF(trim(v_inv.guest_name), ''), 'Invité'),
    'holderName', COALESCE(NULLIF(trim(v_inv.guest_name), ''), 'Invité'),
    'whatsapp', v_inv.guest_phone
  );
END;
$$;

REVOKE ALL ON FUNCTION public.seating_claim_is_mine(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.assign_event_seat(UUID, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.resume_guest_claim(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.assign_event_seat(UUID, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.resume_guest_claim(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_event_seating(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
