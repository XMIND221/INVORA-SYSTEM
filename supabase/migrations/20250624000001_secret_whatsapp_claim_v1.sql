-- INVORA V1 — Récupération accès invité : code secret + WhatsApp (sans OTP SMS)

ALTER TABLE public.invitations
  ADD COLUMN IF NOT EXISTS card_downloaded_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS credit_consumed BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.event_metrics
  ADD COLUMN IF NOT EXISTS invitations_cards_downloaded INTEGER NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.normalize_claim_secret(p_secret TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT upper(regexp_replace(coalesce(trim(p_secret), ''), '[^A-Z0-9]', '', 'g'));
$$;

CREATE OR REPLACE FUNCTION public._resolve_inviter_event_id(p_event_key TEXT)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT e.id
  FROM public.events e
  WHERE (e.id::TEXT = trim(p_event_key) OR e.slug = trim(p_event_key))
    AND e.universe = 'inviter'
    AND e.status <> 'archived'::public.event_status
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.verify_event_claim_secret(
  p_event_key TEXT,
  p_secret_code TEXT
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
BEGIN
  v_secret := public.normalize_claim_secret(p_secret_code);
  IF length(v_secret) < 4 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  v_event_id := public._resolve_inviter_event_id(p_event_key);
  IF v_event_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  SELECT public.normalize_claim_secret(e.claim_secret_code)
  INTO v_stored
  FROM public.events e
  WHERE e.id = v_event_id;

  IF v_stored IS NULL OR v_stored <> v_secret THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_inviter_credit_on_card_generation(
  p_organizer_id UUID,
  p_event_id UUID,
  p_invitation_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invitations%ROWTYPE;
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
  v_remaining INTEGER := 0;
  v_new_balance INTEGER;
BEGIN
  SELECT * INTO v_inv
  FROM public.invitations
  WHERE id = p_invitation_id AND event_id = p_event_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF v_inv.credit_consumed THEN
    RETURN FALSE;
  END IF;

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = p_organizer_id;

  v_used := (
    SELECT COUNT(*)::INTEGER
    FROM public.invitations i
    JOIN public.events e ON e.id = i.event_id
    WHERE e.organizer_id = p_organizer_id
      AND e.universe = 'inviter'
      AND i.credit_consumed = TRUE
  );

  v_remaining := GREATEST(v_balance - v_used, 0);
  IF v_remaining < 1 THEN
    RAISE EXCEPTION 'insufficient_credits';
  END IF;

  UPDATE public.invitations
  SET credit_consumed = TRUE
  WHERE id = p_invitation_id;

  INSERT INTO public.credit_transactions (
    user_id,
    tx_type,
    credits,
    balance_after,
    reference_type,
    reference_id,
    metadata
  ) VALUES (
    p_organizer_id,
    'consumption',
    -1,
    GREATEST(v_balance - v_used - 1, 0),
    'invitation',
    p_invitation_id,
    jsonb_build_object('event_id', p_event_id)
  );

  UPDATE public.event_metrics em
  SET invitations_claimed = COALESCE(em.invitations_claimed, 0) + 1
  WHERE em.event_id = p_event_id;

  RETURN TRUE;
END;
$$;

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
  v_inv public.invitations%ROWTYPE;
  v_reference TEXT;
  v_organizer_id UUID;
  v_already_claimed BOOLEAN;
BEGIN
  v_secret := public.normalize_claim_secret(p_secret_code);
  v_norm := public.normalize_phone_e164(p_whatsapp);

  IF length(v_secret) < 4 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  IF length(v_norm) < 8 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_phone');
  END IF;

  v_event_id := public._resolve_inviter_event_id(p_event_key);
  IF v_event_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_secret');
  END IF;

  IF NOT public.check_claim_lookup_rate_limit(v_event_id, p_device_id, v_norm) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'rate_limited');
  END IF;

  SELECT public.normalize_claim_secret(e.claim_secret_code), e.organizer_id
  INTO v_stored, v_organizer_id
  FROM public.events e
  WHERE e.id = v_event_id;

  IF v_stored IS NULL OR v_stored <> v_secret THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, FALSE);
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
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, FALSE);
    RETURN jsonb_build_object('ok', false, 'reason', 'phone_not_found');
  END IF;

  v_already_claimed := v_inv.claimed = TRUE OR v_inv.status IN ('claimed', 'scanned');

  IF v_already_claimed THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, TRUE);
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
    status = CASE
      WHEN status IN ('created', 'distributed') THEN 'opened'::public.invitation_status
      ELSE status
    END
  WHERE id = v_inv.id;

  UPDATE public.invitations
  SET
    claimed = TRUE,
    claimed_at = COALESCE(claimed_at, NOW()),
    status = 'claimed'::public.invitation_status
  WHERE id = v_inv.id
    AND status NOT IN ('cancelled', 'expired')
  RETURNING * INTO v_inv;

  PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, TRUE);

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

CREATE OR REPLACE FUNCTION public.log_pass_download(
  p_pass_id UUID,
  p_device_id TEXT DEFAULT NULL,
  p_download_kind TEXT DEFAULT 'share',
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_event_id UUID;
BEGIN
  INSERT INTO public.pass_download_logs (pass_id, device_id, download_kind, metadata)
  VALUES (p_pass_id, p_device_id, coalesce(p_download_kind, 'share'), p_metadata)
  RETURNING id INTO v_id;

  UPDATE public.invitations i
  SET card_downloaded_at = COALESCE(i.card_downloaded_at, NOW())
  FROM public.digital_passes dp
  WHERE dp.id = p_pass_id
    AND dp.source_kind = 'invitation'
    AND dp.source_id = i.id
  RETURNING i.event_id INTO v_event_id;

  IF v_event_id IS NOT NULL THEN
    UPDATE public.event_metrics em
    SET invitations_cards_downloaded = (
      SELECT COUNT(*)::INTEGER
      FROM public.invitations inv
      WHERE inv.event_id = v_event_id
        AND inv.card_downloaded_at IS NOT NULL
    )
    WHERE em.event_id = v_event_id;
  END IF;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public._credit_used_for_user(p_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER
  FROM public.invitations i
  JOIN public.events e ON e.id = i.event_id
  WHERE e.organizer_id = p_user_id
    AND e.universe = 'inviter'
    AND i.credit_consumed = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.get_inviter_event_distribution_stats(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_organizer_id UUID;
  v_sent INTEGER := 0;
  v_recovered INTEGER := 0;
  v_downloaded INTEGER := 0;
  v_present INTEGER := 0;
  v_balance INTEGER := 0;
  v_used INTEGER := 0;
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

  SELECT
    COUNT(*) FILTER (WHERE i.status IN ('distributed', 'opened', 'claimed', 'scanned')),
    COUNT(*) FILTER (WHERE i.claimed = TRUE OR i.status IN ('claimed', 'scanned')),
    COUNT(*) FILTER (WHERE i.card_downloaded_at IS NOT NULL),
    COUNT(*) FILTER (WHERE i.status = 'scanned' OR i.scanned_at IS NOT NULL)
  INTO v_sent, v_recovered, v_downloaded, v_present
  FROM public.invitations i
  WHERE i.event_id = p_event_id
    AND i.status NOT IN ('cancelled', 'expired');

  SELECT COALESCE(cw.balance, 0) INTO v_balance
  FROM public.credit_wallets cw
  WHERE cw.user_id = v_organizer_id;

  v_used := public._credit_used_for_user(v_organizer_id);

  RETURN jsonb_build_object(
    'invitationsSent', v_sent,
    'cardsRecovered', v_recovered,
    'cardsDownloaded', v_downloaded,
    'presentEventDay', v_present,
    'creditsConsumed', v_used,
    'creditsRemaining', GREATEST(v_balance - v_used, 0),
    'creditsPurchased', v_balance
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.normalize_claim_secret(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_event_claim_secret(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_inviter_guest_access(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_inviter_event_distribution_stats(UUID) TO authenticated;
