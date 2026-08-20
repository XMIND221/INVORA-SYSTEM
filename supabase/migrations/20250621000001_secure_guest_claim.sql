-- P0 — Sécurisation claim invité : challenge + OTP enforce côté serveur

CREATE TABLE IF NOT EXISTS public.invitation_claim_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  invitation_id UUID NOT NULL REFERENCES public.invitations (id) ON DELETE CASCADE,
  phone_norm TEXT NOT NULL,
  device_id TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_claim_challenges_pending
  ON public.invitation_claim_challenges (id)
  WHERE completed_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_claim_challenges_event_phone
  ON public.invitation_claim_challenges (event_id, phone_norm, created_at DESC);

ALTER TABLE public.invitation_claim_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "claim_challenges_deny" ON public.invitation_claim_challenges
  FOR ALL USING (FALSE);

-- Journal lookups (rate limit)
CREATE TABLE IF NOT EXISTS public.claim_lookup_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events (id) ON DELETE CASCADE,
  phone_norm TEXT NOT NULL,
  device_id TEXT,
  challenge_created BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_claim_lookup_device
  ON public.claim_lookup_attempts (device_id, created_at DESC)
  WHERE device_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_claim_lookup_event_phone
  ON public.claim_lookup_attempts (event_id, phone_norm, created_at DESC);

ALTER TABLE public.claim_lookup_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "claim_lookup_attempts_deny" ON public.claim_lookup_attempts
  FOR ALL USING (FALSE);

CREATE OR REPLACE FUNCTION public.normalize_phone_e164(p_phone TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT regexp_replace(coalesce(trim(p_phone), ''), '[^0-9+]', '', 'g');
$$;

CREATE OR REPLACE FUNCTION public.check_claim_lookup_rate_limit(
  p_event_id UUID,
  p_device_id TEXT DEFAULT NULL,
  p_phone_norm TEXT DEFAULT NULL,
  p_max_per_device INTEGER DEFAULT 10,
  p_max_per_phone_event INTEGER DEFAULT 5
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_device_count INTEGER := 0;
  v_phone_count INTEGER := 0;
BEGIN
  IF p_device_id IS NOT NULL AND length(trim(p_device_id)) > 0 THEN
    SELECT COUNT(*) INTO v_device_count
    FROM public.claim_lookup_attempts
    WHERE device_id = p_device_id
      AND created_at > NOW() - INTERVAL '1 hour';
    IF v_device_count >= p_max_per_device THEN
      RETURN FALSE;
    END IF;
  END IF;

  IF p_event_id IS NOT NULL AND p_phone_norm IS NOT NULL AND length(p_phone_norm) >= 8 THEN
    SELECT COUNT(*) INTO v_phone_count
    FROM public.claim_lookup_attempts
    WHERE event_id = p_event_id
      AND phone_norm = p_phone_norm
      AND created_at > NOW() - INTERVAL '1 hour';
    IF v_phone_count >= p_max_per_phone_event THEN
      RETURN FALSE;
    END IF;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_claim_lookup_attempt(
  p_event_id UUID,
  p_phone_norm TEXT,
  p_device_id TEXT DEFAULT NULL,
  p_challenge_created BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.claim_lookup_attempts (event_id, phone_norm, device_id, challenge_created)
  VALUES (p_event_id, p_phone_norm, p_device_id, p_challenge_created)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.lookup_inviter_guest_for_claim(
  p_event_key TEXT,
  p_phone TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_norm TEXT;
  v_event_id UUID;
  v_inv public.invitations%ROWTYPE;
  v_challenge_id UUID;
BEGIN
  v_norm := public.normalize_phone_e164(p_phone);
  IF length(v_norm) < 8 THEN
    RETURN jsonb_build_object('found', false, 'reason', 'invalid_phone');
  END IF;

  SELECT e.id INTO v_event_id
  FROM public.events e
  WHERE (e.id::TEXT = trim(p_event_key) OR e.slug = trim(p_event_key))
    AND e.universe = 'inviter'
    AND e.status <> 'archived'::public.event_status
  LIMIT 1;

  IF v_event_id IS NULL THEN
    RETURN jsonb_build_object('found', false, 'reason', 'link_expired');
  END IF;

  IF NOT public.check_claim_lookup_rate_limit(v_event_id, p_device_id, v_norm) THEN
    RETURN jsonb_build_object('found', false, 'reason', 'rate_limited');
  END IF;

  SELECT i.* INTO v_inv
  FROM public.invitations i
  WHERE i.event_id = v_event_id
    AND i.status NOT IN ('cancelled', 'expired')
    AND public.normalize_phone_e164(i.guest_phone) = v_norm
  ORDER BY i.created_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, FALSE);
    -- Anti-énumération : même forme de réponse, pas d'OTP côté client
    RETURN jsonb_build_object('found', true, 'otpEligible', false);
  END IF;

  IF v_inv.claimed = true OR v_inv.status = 'claimed' THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, FALSE);
    RETURN jsonb_build_object('found', false, 'reason', 'already_claimed');
  END IF;

  IF v_inv.status IN ('cancelled', 'expired') THEN
    PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, FALSE);
    RETURN jsonb_build_object('found', false, 'reason', 'expired');
  END IF;

  INSERT INTO public.invitation_claim_challenges (
    event_id,
    invitation_id,
    phone_norm,
    device_id,
    expires_at
  ) VALUES (
    v_event_id,
    v_inv.id,
    v_norm,
    NULLIF(trim(p_device_id), ''),
    NOW() + INTERVAL '15 minutes'
  )
  RETURNING id INTO v_challenge_id;

  PERFORM public.log_claim_lookup_attempt(v_event_id, v_norm, p_device_id, TRUE);

  RETURN jsonb_build_object(
    'found', true,
    'otpEligible', true,
    'challengeId', v_challenge_id,
    'firstName', coalesce(
      nullif(trim(v_inv.guest_first_name), ''),
      nullif(split_part(coalesce(v_inv.guest_name, ''), ' ', 1), ''),
      'Invité'
    ),
    'accessTypeCode', coalesce(v_inv.access_type_code, 'standard')
  );
END;
$$;

-- Nouvelle signature : challenge UUID + session OTP obligatoire
DROP FUNCTION IF EXISTS public.complete_guest_invitation_claim(TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.complete_guest_invitation_claim(
  p_challenge_id UUID,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_auth_phone TEXT;
  v_auth_norm TEXT;
  v_challenge public.invitation_claim_challenges%ROWTYPE;
  v_inv public.invitations%ROWTYPE;
  v_reference TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'access_denied');
  END IF;

  SELECT coalesce(
    nullif(trim(auth.jwt() ->> 'phone'), ''),
    (SELECT u.phone FROM auth.users u WHERE u.id = v_uid)
  ) INTO v_auth_phone;

  v_auth_norm := public.normalize_phone_e164(v_auth_phone);
  IF length(v_auth_norm) < 8 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'phone_not_verified');
  END IF;

  SELECT * INTO v_challenge
  FROM public.invitation_claim_challenges
  WHERE id = p_challenge_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'challenge_not_found');
  END IF;

  IF v_challenge.completed_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'challenge_used');
  END IF;

  IF v_challenge.expires_at < NOW() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'challenge_expired');
  END IF;

  IF v_challenge.phone_norm <> v_auth_norm THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'phone_mismatch');
  END IF;

  IF p_device_id IS NOT NULL
     AND v_challenge.device_id IS NOT NULL
     AND v_challenge.device_id <> trim(p_device_id) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'device_mismatch');
  END IF;

  SELECT * INTO v_inv
  FROM public.invitations
  WHERE id = v_challenge.invitation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  IF v_inv.claimed = true OR v_inv.status = 'claimed' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'already_claimed');
  END IF;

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
    claimed = true,
    claimed_at = COALESCE(claimed_at, NOW()),
    status = CASE
      WHEN status IN ('created', 'distributed', 'opened') THEN 'claimed'::public.invitation_status
      ELSE status
    END
  WHERE id = v_inv.id
    AND status NOT IN ('cancelled', 'expired')
  RETURNING * INTO v_inv;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found');
  END IF;

  UPDATE public.invitation_claim_challenges
  SET completed_at = NOW()
  WHERE id = p_challenge_id;

  v_reference := coalesce(nullif(trim(v_inv.unique_code), ''), v_inv.token);

  RETURN jsonb_build_object(
    'ok', true,
    'reference', v_reference,
    'invitationId', v_inv.id,
    'status', v_inv.status::TEXT
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_claim_lookup_rate_limit(UUID, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_claim_lookup_attempt(UUID, TEXT, TEXT, BOOLEAN) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.normalize_phone_e164(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_inviter_guest_for_claim(TEXT, TEXT, TEXT) TO anon, authenticated;

DROP FUNCTION IF EXISTS public.lookup_inviter_guest_for_claim(TEXT, TEXT);

REVOKE ALL ON FUNCTION public.complete_guest_invitation_claim(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_guest_invitation_claim(UUID, TEXT) TO authenticated;
