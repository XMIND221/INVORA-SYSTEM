-- Claim invitation : lier au premier appareil, refuser un second, reset orga.

ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS claimed_device_id TEXT;

CREATE INDEX IF NOT EXISTS idx_invitations_claimed_device
  ON public.invitations (event_id)
  WHERE claimed_device_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.claim_inviter_guest_access(
  p_event_key TEXT,
  p_secret_code TEXT,
  p_whatsapp TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_id UUID;
  v_secret TEXT;
  v_stored TEXT;
  v_norm TEXT;
  v_device TEXT;
  v_inv public.invitations%ROWTYPE;
  v_reference TEXT;
  v_organizer_id UUID;
  v_already_claimed BOOLEAN;
BEGIN
  v_secret := public.normalize_claim_secret(p_secret_code);
  v_norm := public.normalize_phone_e164(p_whatsapp);
  v_device := nullif(trim(coalesce(p_device_id, '')), '');

  IF length(v_secret) < 4 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  IF length(v_norm) < 8 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_phone');
  END IF;

  IF v_device IS NULL OR length(v_device) < 8 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'missing_device_id');
  END IF;

  v_event_id := public._resolve_inviter_event_id(p_event_key);
  IF v_event_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  IF NOT public.check_claim_lookup_rate_limit(v_event_id, v_device, v_norm) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'rate_limited');
  END IF;

  SELECT public.normalize_claim_secret(e.claim_secret_code), e.organizer_id
  INTO v_stored, v_organizer_id
  FROM public.events e
  WHERE e.id = v_event_id;

  IF v_stored IS NULL OR v_stored <> v_secret THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  SELECT i.* INTO v_inv
  FROM public.invitations i
  WHERE i.event_id = v_event_id
    AND i.status NOT IN ('cancelled', 'expired')
    AND public.normalize_phone_e164(i.guest_phone) = v_norm
  ORDER BY i.created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
    RETURN jsonb_build_object('ok', false, 'reason', 'phone_not_found');
  END IF;

  v_already_claimed := v_inv.claimed = TRUE OR v_inv.status IN ('claimed', 'scanned');

  IF v_already_claimed THEN
    IF v_inv.claimed_device_id IS NOT NULL AND v_inv.claimed_device_id <> v_device THEN
      PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
      RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed_other_device');
    END IF;

    IF v_inv.claimed_device_id IS NULL THEN
      UPDATE public.invitations
      SET claimed_device_id = v_device
      WHERE id = v_inv.id
      RETURNING * INTO v_inv;
    END IF;

    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, TRUE);
    v_reference := coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token);
    RETURN jsonb_build_object(
      'ok', true,
      'reference', v_reference,
      'invitationId', v_inv.id,
      'status', v_inv.status::TEXT,
      'alreadyClaimed', true,
      'creditConsumed', false,
      'firstName', coalesce(nullif(trim(v_inv.guest_first_name), ''), 'Invité'),
      'accessTypeCode', coalesce(v_inv.access_type_code, 'standard')
    );
  END IF;

  BEGIN
    PERFORM public.consume_inviter_credit_on_card_generation(v_organizer_id, v_event_id, v_inv.id);
  EXCEPTION
    WHEN OTHERS THEN
      IF SQLERRM LIKE '%insufficient_credits%' THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'insufficient_credits');
      END IF;
      RAISE;
  END;

  UPDATE public.invitations
  SET
    opened_at = COALESCE(opened_at, NOW()),
    claimed = TRUE,
    claimed_at = COALESCE(claimed_at, NOW()),
    claimed_device_id = v_device,
    status = 'claimed'::public.invitation_status
  WHERE id = v_inv.id
    AND status NOT IN ('cancelled', 'expired')
  RETURNING * INTO v_inv;

  IF NOT FOUND THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
    RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed_other_device');
  END IF;

  PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, TRUE);

  v_reference := coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token);

  RETURN jsonb_build_object(
    'ok', true,
    'reference', v_reference,
    'invitationId', v_inv.id,
    'status', v_inv.status::TEXT,
    'alreadyClaimed', false,
    'creditConsumed', true,
    'firstName', coalesce(nullif(trim(v_inv.guest_first_name), ''), 'Invité'),
    'accessTypeCode', coalesce(v_inv.access_type_code, 'standard')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.reset_inviter_guest_claim(p_invitation_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_event_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT e.organizer_id, e.id INTO v_organizer_id, v_event_id
  FROM public.invitations i
  JOIN public.events e ON e.id = i.event_id
  WHERE i.id = p_invitation_id
    AND e.universe = 'inviter'
    AND i.status NOT IN ('cancelled', 'expired');

  IF v_organizer_id IS NULL THEN
    RAISE EXCEPTION 'not_found';
  END IF;

  IF v_organizer_id <> v_uid AND NOT public.is_event_administrator(v_event_id, v_uid) THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  UPDATE public.invitations
  SET claimed_device_id = NULL
  WHERE id = p_invitation_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_digital_pass_by_reference(
  p_reference TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref TEXT := public.normalize_pass_reference(p_reference);
  v_inv public.invitations%ROWTYPE;
  v_ticket public.tickets%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_type public.ticket_types%ROWTYPE;
  v_org public.profiles%ROWTYPE;
  v_pass public.digital_passes%ROWTYPE;
  v_pass_type public.digital_pass_type;
  v_status public.digital_pass_status;
  v_holder TEXT;
  v_label TEXT;
  v_kind public.pass_source_kind;
  v_source_id UUID;
  v_public_token TEXT;
  v_qr TEXT;
  v_reference TEXT;
  v_guest_kind public.guest_access_kind;
  v_device TEXT := nullif(trim(coalesce(p_device_id, '')), '');
BEGIN
  IF v_ref IS NULL OR v_ref = '' THEN
    RAISE EXCEPTION 'invalid_reference';
  END IF;

  SELECT * INTO v_inv FROM public.invitations i
  WHERE i.token = v_ref
     OR i.unique_code = v_ref
     OR upper(i.unique_code) = upper(v_ref)
     OR i.qr_payload = v_ref
     OR i.qr_payload = p_reference
  ORDER BY i.created_at DESC
  LIMIT 1;

  IF FOUND AND v_inv.status IN ('cancelled', 'expired') THEN
    RAISE EXCEPTION 'pass_cancelled';
  END IF;

  IF FOUND THEN
    IF v_inv.claimed_device_id IS NULL OR v_device IS NULL OR v_inv.claimed_device_id <> v_device THEN
      RETURN NULL;
    END IF;

    v_kind := 'invitation';
    v_source_id := v_inv.id;
    v_public_token := v_inv.token;
    v_reference := coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token);
    v_qr := coalesce(nullif(trim(v_inv.qr_payload), ''), v_inv.token);
    v_holder := trim(coalesce(v_inv.guest_first_name, '') || ' ' || coalesce(v_inv.guest_last_name, ''));
    SELECT label INTO v_label FROM public.access_types
    WHERE event_id = v_inv.event_id AND code = v_inv.access_type_code
    LIMIT 1;
    v_label := coalesce(v_label, v_inv.access_type_code, 'Invitation');
    v_pass_type := public.map_digital_pass_type('invitation', v_inv.access_type_code);

    v_status := CASE
      WHEN v_inv.status = 'scanned' THEN 'used'::public.digital_pass_status
      WHEN v_inv.status = 'expired' THEN 'expired'::public.digital_pass_status
      WHEN v_inv.status = 'cancelled' THEN 'cancelled'::public.digital_pass_status
      ELSE 'active'::public.digital_pass_status
    END;

    PERFORM public.mark_invitation_opened(v_inv.token);
    v_guest_kind := 'invitation';
  ELSE
    SELECT * INTO v_ticket FROM public.tickets t
    WHERE t.access_token = v_ref
       OR t.unique_code = v_ref
       OR upper(t.unique_code) = upper(v_ref)
       OR t.qr_payload = v_ref
       OR t.qr_payload = p_reference
    ORDER BY t.created_at DESC
    LIMIT 1;

    IF NOT FOUND THEN
      RETURN NULL;
    END IF;

    IF v_ticket.payment_status NOT IN ('paid', 'free') THEN
      v_status := 'pending'::public.digital_pass_status;
    ELSIF v_ticket.scanned_at IS NOT NULL THEN
      v_status := 'used'::public.digital_pass_status;
    ELSIF v_ticket.payment_status IN ('refunded', 'failed') THEN
      v_status := 'cancelled'::public.digital_pass_status;
    ELSE
      v_status := 'active'::public.digital_pass_status;
    END IF;

    SELECT * INTO v_type FROM public.ticket_types WHERE id = v_ticket.ticket_type_id;
    v_kind := 'ticket';
    v_source_id := v_ticket.id;
    v_public_token := v_ticket.access_token;
    v_reference := coalesce(nullif(trim(v_ticket.unique_code), ''), v_ticket.access_token);
    v_qr := coalesce(nullif(trim(v_ticket.qr_payload), ''), v_ticket.access_token);
    v_holder := trim(coalesce(v_ticket.buyer_first_name, '') || ' ' || coalesce(v_ticket.buyer_last_name, ''));
    v_label := coalesce(v_type.name, 'Billet');
    v_pass_type := public.map_digital_pass_type('ticket', v_type.name);
    v_guest_kind := 'ticket';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = coalesce(v_inv.event_id, v_ticket.event_id);
  SELECT * INTO v_org FROM public.profiles WHERE id = v_event.organizer_id;

  INSERT INTO public.digital_passes (
    source_kind, source_id, event_id, reference, pass_type, signature,
    status, qr_payload, public_token, holder_name, access_type_label, updated_at
  ) VALUES (
    v_kind, v_source_id, v_event.id, v_reference, v_pass_type,
    'pending', v_status, v_qr, v_public_token, nullif(v_holder, ''), v_label, NOW()
  )
  ON CONFLICT (source_kind, source_id) DO UPDATE SET
    reference = EXCLUDED.reference,
    pass_type = EXCLUDED.pass_type,
    status = EXCLUDED.status,
    qr_payload = EXCLUDED.qr_payload,
    public_token = EXCLUDED.public_token,
    holder_name = EXCLUDED.holder_name,
    access_type_label = EXCLUDED.access_type_label,
    updated_at = NOW()
  RETURNING * INTO v_pass;

  UPDATE public.digital_passes
  SET signature = public.compute_digital_pass_signature(id, reference, event_id, public_token)
  WHERE id = v_pass.id
  RETURNING * INTO v_pass;

  PERFORM public.log_pass_view(v_pass.id, p_device_id, 'app', jsonb_build_object('reference', v_ref));
  IF p_device_id IS NOT NULL THEN
    PERFORM public.record_guest_access(p_device_id, v_guest_kind, v_public_token, v_event.id);
  END IF;

  RETURN jsonb_build_object(
    'passId', v_pass.id,
    'eventId', v_event.id,
    'reference', v_pass.reference,
    'passType', v_pass.pass_type,
    'signature', v_pass.signature,
    'status', v_pass.status,
    'qrPayload', v_pass.qr_payload,
    'publicToken', v_pass.public_token,
    'sourceKind', v_pass.source_kind,
    'holderName', coalesce(v_pass.holder_name, 'Invité'),
    'accessTypeLabel', v_pass.access_type_label,
    'event', jsonb_build_object(
      'title', v_event.title,
      'startsAt', v_event.starts_at,
      'endsAt', v_event.ends_at,
      'location', v_event.location,
      'coverUrl', v_event.cover_url,
      'organizerName', coalesce(v_org.full_name, v_org.email, 'Organisateur')
    ),
    'guestSummary', CASE
      WHEN p_device_id IS NULL THEN NULL
      ELSE public.get_guest_access_summary(p_device_id)
    END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_inviter_card_recoveries(
  p_event_id UUID,
  p_limit INTEGER DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_rows JSONB;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  SELECT e.organizer_id INTO v_organizer_id
  FROM public.events e
  WHERE e.id = p_event_id AND e.universe = 'inviter';

  IF v_organizer_id IS NULL OR (v_organizer_id <> v_uid AND NOT public.is_event_administrator(p_event_id, v_uid)) THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(t)::JSONB ORDER BY t."claimedAt" DESC NULLS LAST), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT
      i.id,
      coalesce(
        nullif(trim(i.guest_first_name), ''),
        nullif(trim(i.guest_name), ''),
        'Invité'
      ) AS "guestName",
      i.claimed_at AS "claimedAt",
      to_char(i.claimed_at AT TIME ZONE 'Africa/Dakar', 'DD/MM/YYYY') AS "claimedDate",
      to_char(i.claimed_at AT TIME ZONE 'Africa/Dakar', 'HH24:MI') AS "claimedTime",
      CASE
        WHEN i.status = 'scanned' OR i.scanned_at IS NOT NULL THEN 'Présent Jour J'
        WHEN i.claimed = TRUE OR i.status IN ('claimed', 'scanned') THEN 'Carte récupérée'
        ELSE 'En attente'
      END AS "statusLabel",
      (i.claimed_device_id IS NOT NULL) AS "canReset"
    FROM public.invitations i
    WHERE i.event_id = p_event_id
      AND (i.claimed = TRUE OR i.status IN ('claimed', 'scanned'))
      AND i.status NOT IN ('cancelled', 'expired')
    ORDER BY i.claimed_at DESC NULLS LAST
    LIMIT GREATEST(1, LEAST(coalesce(p_limit, 50), 100))
  ) t;

  RETURN v_rows;
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_inviter_guest_access(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reset_inviter_guest_claim(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_digital_pass_by_reference(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_inviter_card_recoveries(UUID, INTEGER) TO authenticated;
