-- Code unique par invité / numéro de téléphone :
-- 1) enqueue_inviter_distributions (version 12-06 : code visible dans le WhatsApp) envoie le unique_code
--    propre à chaque invitation (jamais le même code partagé).
-- 2) claim_inviter_guest_access (version 09-12 : crédit, portefeuille, statut) vérifie le unique_code
--    de l'invité ; le code de l'événement reste accepté pour les invitations créées avant la mise en service.

CREATE OR REPLACE FUNCTION public.generate_guest_unique_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_out TEXT := '';
  v_i INTEGER;
BEGIN
  FOR v_i IN 1..8 LOOP
    v_out := v_out || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
  END LOOP;
  RETURN v_out;
END;
$$;

-- S'assurer que toutes les invitations existantes sans unique_code en reçoivent un unique
UPDATE public.invitations
SET unique_code = public.generate_guest_unique_code()
WHERE unique_code IS NULL OR btrim(unique_code) = '';

CREATE OR REPLACE FUNCTION public.enqueue_inviter_distributions(
  p_event_id UUID,
  p_invitation_ids UUID[],
  p_channels public.distribution_channel[],
  p_claim_url TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_ch public.distribution_channel;
  v_inv_id UUID;
  v_inv_channels public.distribution_channel[];
  v_notif_ch public.notification_channel[];
  v_count INTEGER := 0;
  v_vars JSONB;
  v_link TEXT;
  v_secret TEXT;
  v_holder TEXT;
  v_email TEXT;
  v_phone TEXT;
BEGIN
  IF NOT public.is_event_organizer(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;


  FOREACH v_inv_id IN ARRAY p_invitation_ids
  LOOP
    SELECT * INTO v_inv FROM public.invitations WHERE id = v_inv_id AND event_id = p_event_id;
    IF NOT FOUND THEN CONTINUE; END IF;

    v_email := NULLIF(TRIM(COALESCE(v_inv.guest_email, '')), '');
    v_phone := NULLIF(TRIM(COALESCE(v_inv.guest_phone, '')), '');

    v_inv_channels := ARRAY[]::public.distribution_channel[];
    FOREACH v_ch IN ARRAY p_channels
    LOOP
      IF v_ch = 'email' AND v_email IS NOT NULL THEN
        v_inv_channels := v_inv_channels || 'email'::public.distribution_channel;
      ELSIF v_ch = 'whatsapp' AND v_phone IS NOT NULL THEN
        v_inv_channels := v_inv_channels || 'whatsapp'::public.distribution_channel;
      END IF;
    END LOOP;

    IF COALESCE(array_length(v_inv_channels, 1), 0) = 0 THEN
      CONTINUE;
    END IF;

    -- Code propre à CET invité (jamais le code partagé de l'événement).
    v_secret := NULLIF(TRIM(COALESCE(v_inv.unique_code, '')), '');
    IF v_secret IS NULL THEN
      v_secret := public.generate_guest_unique_code();
      UPDATE public.invitations SET unique_code = v_secret WHERE id = v_inv.id;
      v_inv.unique_code := v_secret;
    END IF;

    v_notif_ch := ARRAY[]::public.notification_channel[];
    FOREACH v_ch IN ARRAY v_inv_channels
    LOOP
      v_notif_ch := v_notif_ch || CASE v_ch
        WHEN 'email' THEN ARRAY['email']::public.notification_channel[]
        WHEN 'whatsapp' THEN ARRAY['whatsapp']::public.notification_channel[]
        ELSE ARRAY[]::public.notification_channel[]
      END;
    END LOOP;

    v_link := NULLIF(TRIM(COALESCE(p_claim_url, '')), '');
    IF v_link IS NULL OR v_link !~* '^https://' THEN
      v_link := COALESCE(NULLIF(TRIM(COALESCE(v_inv.qr_payload, '')), ''), '/invite/' || v_inv.token);
    END IF;

    IF v_link ~* '^https://' AND v_secret IS NOT NULL THEN
      IF position('code=' IN lower(v_link)) = 0 THEN
        v_link := v_link || CASE WHEN position('?' IN v_link) > 0 THEN '&' ELSE '?' END
          || 'code=' || replace(v_secret, ' ', '');
      END IF;
    END IF;

    UPDATE public.invitations
    SET
      status = CASE
        WHEN status = 'created'::public.invitation_status THEN 'distributed'::public.invitation_status
        ELSE status
      END,
      distributed_at = COALESCE(distributed_at, NOW()),
      distribution_channels = (
        SELECT ARRAY(
          SELECT DISTINCT unnest(COALESCE(distribution_channels, '{}') || v_inv_channels)
        )
      )
    WHERE id = v_inv.id;

    FOREACH v_ch IN ARRAY v_inv_channels
    LOOP
      INSERT INTO public.invitation_distributions (invitation_id, channel, metadata)
      VALUES (v_inv.id, v_ch, jsonb_build_object('source', 'enqueue_inviter_distributions'));
    END LOOP;

    v_holder := TRIM(COALESCE(v_inv.guest_first_name, '') || ' ' || COALESCE(v_inv.guest_last_name, ''));
    IF v_holder = '' THEN
      v_holder := COALESCE(v_phone, v_email, 'Invité');
    END IF;
    IF v_secret IS NOT NULL AND position(', code ' IN lower(v_holder)) = 0 THEN
      v_holder := v_holder || ', code ' || upper(replace(v_secret, ' ', ''));
    END IF;

    v_vars := jsonb_build_object(
      'event_name', v_event.title,
      'holder_name', v_holder,
      'access_code', v_inv.unique_code,
      'secure_link', v_link,
      'ticket_type', v_inv.access_type_code
    );

    PERFORM public.emit_notification_event(
      'invitation_sent',
      'inviter',
      p_event_id,
      auth.uid(),
      v_inv.user_id,
      v_email,
      v_phone,
      'invitation',
      v_inv.id,
      v_vars,
      v_notif_ch
    );

    v_count := v_count + 1;
  END LOOP;

  RETURN jsonb_build_object('queued', v_count, 'channels', p_channels);
END;
$$;

GRANT EXECUTE ON FUNCTION public.enqueue_inviter_distributions(UUID, UUID[], public.distribution_channel[], TEXT)
  TO authenticated;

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
  v_event_secret TEXT;
  v_inv_secret TEXT;
  v_norm TEXT;
  v_device TEXT;
  v_inv public.invitations%ROWTYPE;
  v_reference TEXT;
  v_organizer_id UUID;
  v_already_claimed BOOLEAN;
  v_uid UUID := auth.uid();
BEGIN
  v_secret := public.normalize_claim_secret(p_secret_code);
  v_norm := public.normalize_phone_e164(p_whatsapp);
  v_device := nullif(trim(coalesce(p_device_id, '')), '');

  IF length(v_secret) < 4 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  IF v_norm IS NULL OR length(v_norm) < 8 THEN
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
  INTO v_event_secret, v_organizer_id
  FROM public.events e
  WHERE e.id = v_event_id;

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

  -- Code propre à cet invité (repli sur le code de l'événement si l'invitation n'en a pas).
  -- Transition : les invitations créées avant la mise en service ont reçu le code partagé de
  -- l'événement ; on l'accepte encore pour elles, jamais pour les nouvelles.
  v_inv_secret := public.normalize_claim_secret(v_inv.unique_code);
  IF v_inv_secret IS NOT NULL AND length(v_inv_secret) >= 4 THEN
    IF v_inv_secret <> v_secret
       AND NOT (
         v_inv.created_at < TIMESTAMPTZ '2026-12-10 16:30:00+00'
         AND v_event_secret IS NOT NULL
         AND v_event_secret = v_secret
       ) THEN
      PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
      RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
    END IF;
  ELSIF v_event_secret IS NULL OR v_event_secret <> v_secret THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  v_already_claimed := v_inv.claimed = TRUE OR v_inv.status IN ('claimed', 'scanned');

  IF v_already_claimed THEN
    IF v_inv.claimed_device_id IS NOT NULL AND v_inv.claimed_device_id <> v_device THEN
      -- Compte connecté propriétaire : autoriser le même téléphone
      IF NOT (
        v_uid IS NOT NULL
        AND (
          v_inv.user_id = v_uid
          OR v_inv.claimed_by = v_uid
        )
      ) THEN
        PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
        RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed_other_device');
      END IF;
    END IF;

    IF v_inv.claimed_device_id IS NULL THEN
      UPDATE public.invitations
      SET claimed_device_id = v_device
      WHERE id = v_inv.id
      RETURNING * INTO v_inv;
    END IF;

    IF v_uid IS NOT NULL AND (v_inv.user_id IS NULL OR v_inv.claimed_by IS NULL) THEN
      UPDATE public.invitations
      SET
        user_id = COALESCE(user_id, v_uid),
        claimed_by = COALESCE(claimed_by, v_uid)
      WHERE id = v_inv.id
      RETURNING * INTO v_inv;

      INSERT INTO public.wallet_passes (user_id, event_id, pass_type, reference_id, qr_payload)
      VALUES (
        v_uid,
        v_inv.event_id,
        'invitation',
        v_inv.id,
        COALESCE(v_inv.qr_payload, v_inv.token)
      )
      ON CONFLICT (user_id, pass_type, reference_id) DO NOTHING;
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
      'linkedToAccount', v_uid IS NOT NULL,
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
    user_id = COALESCE(user_id, v_uid),
    claimed_by = COALESCE(claimed_by, v_uid),
    status = 'claimed'::public.invitation_status
  WHERE id = v_inv.id
    AND status NOT IN ('cancelled', 'expired')
  RETURNING * INTO v_inv;

  IF NOT FOUND THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, v_device, FALSE);
    RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed_other_device');
  END IF;

  IF v_uid IS NOT NULL THEN
    INSERT INTO public.wallet_passes (user_id, event_id, pass_type, reference_id, qr_payload)
    VALUES (
      v_uid,
      v_inv.event_id,
      'invitation',
      v_inv.id,
      COALESCE(v_inv.qr_payload, v_inv.token)
    )
    ON CONFLICT (user_id, pass_type, reference_id) DO NOTHING;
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
    'linkedToAccount', v_uid IS NOT NULL,
    'firstName', coalesce(nullif(trim(v_inv.guest_first_name), ''), 'Invité'),
    'accessTypeCode', coalesce(v_inv.access_type_code, 'standard')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_inviter_guest_access(TEXT, TEXT, TEXT, TEXT)
  TO anon, authenticated;
