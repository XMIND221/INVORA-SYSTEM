-- INVORA — invitations in-app pour comptes existants + claim lié au compte
-- 1) reconcile_user_invitations : match téléphone via normalize_phone_e164
-- 2) claim_inviter_guest_access : si auth.uid(), rattache user_id / claimed_by + wallet
-- 3) send_inviter_in_app_invites : envoi notification in-app + push aux profils trouvés

CREATE OR REPLACE FUNCTION public.reconcile_user_invitations(p_user_id UUID DEFAULT auth.uid())
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_count INTEGER := 0;
  v_row public.invitations%ROWTYPE;
  v_phone_norm TEXT;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  v_phone_norm := NULLIF(public.normalize_phone_e164(COALESCE(v_profile.phone, '')), '');

  FOR v_row IN
    SELECT * FROM public.invitations
    WHERE user_id IS NULL
      AND status NOT IN ('cancelled', 'expired')
      AND (
        (
          v_phone_norm IS NOT NULL
          AND NULLIF(public.normalize_phone_e164(COALESCE(guest_phone, '')), '') = v_phone_norm
        )
        OR (
          v_profile.email IS NOT NULL
          AND guest_email IS NOT NULL
          AND lower(trim(guest_email)) = lower(trim(v_profile.email))
        )
      )
  LOOP
    UPDATE public.invitations
    SET
      user_id = p_user_id,
      claimed = TRUE,
      claimed_at = COALESCE(claimed_at, NOW()),
      claimed_by = COALESCE(claimed_by, p_user_id),
      status = CASE
        WHEN status IN ('created', 'distributed', 'opened') THEN 'claimed'::public.invitation_status
        ELSE status
      END
    WHERE id = v_row.id;

    INSERT INTO public.wallet_passes (user_id, event_id, pass_type, reference_id, qr_payload)
    VALUES (
      p_user_id,
      v_row.event_id,
      'invitation',
      v_row.id,
      COALESCE(v_row.qr_payload, v_row.token)
    )
    ON CONFLICT (user_id, pass_type, reference_id) DO NOTHING;

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.send_inviter_in_app_invites(
  p_event_id UUID,
  p_invitation_ids UUID[]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_profile_id UUID;
  v_phone_norm TEXT;
  v_sent INTEGER := 0;
  v_skipped INTEGER := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  IF NOT public.is_event_organizer(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  FOR v_inv IN
    SELECT * FROM public.invitations
    WHERE event_id = p_event_id
      AND id = ANY (p_invitation_ids)
      AND status NOT IN ('cancelled', 'expired')
  LOOP
    v_phone_norm := NULLIF(public.normalize_phone_e164(COALESCE(v_inv.guest_phone, '')), '');
    IF v_phone_norm IS NULL THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    SELECT p.id INTO v_profile_id
    FROM public.profiles p
    WHERE NULLIF(public.normalize_phone_e164(COALESCE(p.phone, '')), '') = v_phone_norm
    LIMIT 1;

    IF v_profile_id IS NULL THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    UPDATE public.invitations
    SET
      user_id = v_profile_id,
      distributed_at = COALESCE(distributed_at, NOW()),
      status = CASE
        WHEN status = 'created' THEN 'distributed'::public.invitation_status
        ELSE status
      END
    WHERE id = v_inv.id;

    INSERT INTO public.wallet_passes (user_id, event_id, pass_type, reference_id, qr_payload)
    VALUES (
      v_profile_id,
      v_inv.event_id,
      'invitation',
      v_inv.id,
      COALESCE(v_inv.qr_payload, v_inv.token)
    )
    ON CONFLICT (user_id, pass_type, reference_id) DO NOTHING;

    PERFORM public.emit_notification_event(
      'invitation_sent',
      'inviter'::public.notification_category,
      p_event_id,
      auth.uid(),
      v_profile_id,
      NULL,
      v_inv.guest_phone,
      'invitation',
      v_inv.id,
      jsonb_build_object(
        'event_name', COALESCE(v_event.title, 'Événement'),
        'holder_name', COALESCE(v_inv.guest_name, 'Invité'),
        'ticket_type', COALESCE(v_inv.access_type_code, 'standard'),
        'access_code', COALESCE(v_inv.unique_code, v_inv.token),
        'secure_link', '/(tabs)/wallet',
        'dedupeKey', 'in_app:' || v_inv.id::text
      ),
      ARRAY['in_app', 'push']::public.notification_channel[]
    );

    v_sent := v_sent + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true,
    'sent', v_sent,
    'skipped', v_skipped
  );
END;
$$;

-- Claim : rattache aussi le compte connecté (auth.uid) + wallet_passes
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
  v_uid UUID := auth.uid();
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

INSERT INTO public.notification_templates (slug, channel, category, subject_template, body_template)
VALUES (
  'invitation_sent',
  'push',
  'inviter',
  'Nouvelle invitation INVORA',
  '{{event_name}} — accès {{ticket_type}} dans Mes cartes.'
)
ON CONFLICT (slug, channel) DO UPDATE
SET
  subject_template = EXCLUDED.subject_template,
  body_template = EXCLUDED.body_template;

GRANT EXECUTE ON FUNCTION public.send_inviter_in_app_invites(UUID, UUID[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reconcile_user_invitations(UUID) TO authenticated;
