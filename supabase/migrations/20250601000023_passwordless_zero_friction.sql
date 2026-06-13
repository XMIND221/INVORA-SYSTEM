-- PHASE 26 — Passwordless & zero friction access

CREATE TYPE public.otp_channel AS ENUM ('email', 'sms', 'whatsapp', 'apple', 'google', 'password');
CREATE TYPE public.guest_access_kind AS ENUM ('invitation', 'ticket');

-- Tentatives OTP / rate limit (journal + anti brute-force)
CREATE TABLE IF NOT EXISTS public.otp_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier TEXT NOT NULL,
  channel public.otp_channel NOT NULL DEFAULT 'email',
  attempt_kind TEXT NOT NULL CHECK (attempt_kind IN ('send', 'verify', 'fail')),
  device_id TEXT,
  ip_address INET,
  success BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_attempts_identifier ON public.otp_attempts (identifier, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_otp_attempts_device ON public.otp_attempts (device_id, created_at DESC);

-- Sessions appareil (guest + auth)
CREATE TABLE IF NOT EXISTS public.device_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  device_fingerprint TEXT,
  user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  platform TEXT,
  app_version TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (device_id)
);

CREATE INDEX IF NOT EXISTS idx_device_sessions_user ON public.device_sessions (user_id);

-- Accès consultés sans compte
CREATE TABLE IF NOT EXISTS public.guest_accesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  access_kind public.guest_access_kind NOT NULL,
  public_token TEXT NOT NULL,
  event_id UUID REFERENCES public.events (id) ON DELETE SET NULL,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  linked_user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  linked_at TIMESTAMPTZ,
  UNIQUE (device_id, public_token)
);

CREATE INDEX IF NOT EXISTS idx_guest_accesses_device ON public.guest_accesses (device_id, viewed_at DESC);

-- Journal sessions auth (audit)
CREATE TABLE IF NOT EXISTS public.auth_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  device_id TEXT,
  channel public.otp_channel NOT NULL,
  is_new_user BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON public.auth_sessions (user_id, created_at DESC);

-- Codes d'activation scanner terrain (organisateur)
CREATE TABLE IF NOT EXISTS public.event_scanner_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  label TEXT,
  gate_code public.scanner_gate_code NOT NULL DEFAULT 'main',
  expires_at TIMESTAMPTZ,
  max_sessions INTEGER NOT NULL DEFAULT 50,
  session_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, code)
);

CREATE INDEX IF NOT EXISTS idx_event_scanner_codes_lookup ON public.event_scanner_codes (code) WHERE is_active = TRUE;

-- Sessions scanner temporaires (sans compte)
CREATE TABLE IF NOT EXISTS public.scanner_temporary_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token TEXT NOT NULL UNIQUE,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  activation_code_id UUID REFERENCES public.event_scanner_codes (id) ON DELETE SET NULL,
  device_id TEXT NOT NULL,
  device_fingerprint TEXT,
  gate_code public.scanner_gate_code NOT NULL DEFAULT 'main',
  expires_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scanner_temp_active ON public.scanner_temporary_sessions (session_token)
  WHERE is_active = TRUE;

ALTER TABLE public.otp_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guest_accesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auth_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_scanner_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scanner_temporary_sessions ENABLE ROW LEVEL SECURITY;

-- RLS : pas d'accès direct client — RPC uniquement
CREATE POLICY "otp_attempts_deny" ON public.otp_attempts FOR ALL USING (FALSE);
CREATE POLICY "device_sessions_deny" ON public.device_sessions FOR ALL USING (FALSE);
CREATE POLICY "guest_accesses_deny" ON public.guest_accesses FOR ALL USING (FALSE);
CREATE POLICY "auth_sessions_deny" ON public.auth_sessions FOR ALL USING (FALSE);
CREATE POLICY "event_scanner_codes_deny" ON public.event_scanner_codes FOR ALL USING (FALSE);
CREATE POLICY "scanner_temp_deny" ON public.scanner_temporary_sessions FOR ALL USING (FALSE);

-- Rate limit helper
CREATE OR REPLACE FUNCTION public.check_otp_rate_limit(
  p_identifier TEXT,
  p_channel public.otp_channel DEFAULT 'email',
  p_device_id TEXT DEFAULT NULL,
  p_max_send_per_hour INTEGER DEFAULT 5,
  p_max_fail_per_hour INTEGER DEFAULT 10
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sends INTEGER;
  v_fails INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_sends FROM public.otp_attempts
  WHERE identifier = lower(trim(p_identifier))
    AND channel = p_channel
    AND attempt_kind = 'send'
    AND created_at > NOW() - INTERVAL '1 hour';

  IF v_sends >= p_max_send_per_hour THEN
    RETURN FALSE;
  END IF;

  IF p_device_id IS NOT NULL THEN
    SELECT COUNT(*) INTO v_fails FROM public.otp_attempts
    WHERE device_id = p_device_id
      AND attempt_kind = 'fail'
      AND created_at > NOW() - INTERVAL '1 hour';
    IF v_fails >= p_max_fail_per_hour THEN
      RETURN FALSE;
    END IF;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_otp_attempt(
  p_identifier TEXT,
  p_channel public.otp_channel,
  p_attempt_kind TEXT,
  p_device_id TEXT DEFAULT NULL,
  p_success BOOLEAN DEFAULT FALSE,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.otp_attempts (identifier, channel, attempt_kind, device_id, success, metadata)
  VALUES (lower(trim(p_identifier)), p_channel, p_attempt_kind, p_device_id, p_success, p_metadata)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.upsert_device_session(
  p_device_id TEXT,
  p_device_fingerprint TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_platform TEXT DEFAULT NULL,
  p_app_version TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.device_sessions (device_id, device_fingerprint, user_id, platform, app_version, last_seen_at)
  VALUES (p_device_id, p_device_fingerprint, p_user_id, p_platform, p_app_version, NOW())
  ON CONFLICT (device_id) DO UPDATE SET
    device_fingerprint = COALESCE(EXCLUDED.device_fingerprint, device_sessions.device_fingerprint),
    user_id = COALESCE(EXCLUDED.user_id, device_sessions.user_id),
    platform = COALESCE(EXCLUDED.platform, device_sessions.platform),
    app_version = COALESCE(EXCLUDED.app_version, device_sessions.app_version),
    last_seen_at = NOW()
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_guest_access(
  p_device_id TEXT,
  p_access_kind public.guest_access_kind,
  p_public_token TEXT,
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv_count INTEGER;
  v_tix_count INTEGER;
  v_total INTEGER;
BEGIN
  IF p_device_id IS NULL OR trim(p_device_id) = '' OR p_public_token IS NULL THEN
    RAISE EXCEPTION 'invalid_params';
  END IF;

  INSERT INTO public.guest_accesses (device_id, access_kind, public_token, event_id)
  VALUES (p_device_id, p_access_kind, trim(p_public_token), p_event_id)
  ON CONFLICT (device_id, public_token) DO UPDATE SET viewed_at = NOW();

  SELECT COUNT(*) INTO v_inv_count FROM public.guest_accesses
  WHERE device_id = p_device_id AND access_kind = 'invitation' AND linked_user_id IS NULL;

  SELECT COUNT(*) INTO v_tix_count FROM public.guest_accesses
  WHERE device_id = p_device_id AND access_kind = 'ticket' AND linked_user_id IS NULL;

  v_total := v_inv_count + v_tix_count;

  RETURN jsonb_build_object(
    'invitationCount', v_inv_count,
    'ticketCount', v_tix_count,
    'totalCount', v_total,
    'shouldPromptAccount', v_total >= 3
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_guest_access_summary(p_device_id TEXT)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'invitationCount', COUNT(*) FILTER (WHERE access_kind = 'invitation' AND linked_user_id IS NULL),
    'ticketCount', COUNT(*) FILTER (WHERE access_kind = 'ticket' AND linked_user_id IS NULL),
    'totalCount', COUNT(*) FILTER (WHERE linked_user_id IS NULL),
    'shouldPromptAccount', COUNT(*) FILTER (WHERE linked_user_id IS NULL) >= 3
  )
  FROM public.guest_accesses
  WHERE device_id = p_device_id;
$$;

CREATE OR REPLACE FUNCTION public.link_guest_accesses_to_user(
  p_device_id TEXT,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
  v_linked INTEGER := 0;
  v_errors INTEGER := 0;
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF p_device_id IS NULL OR trim(p_device_id) = '' THEN
    RETURN jsonb_build_object('linked', 0, 'errors', 0);
  END IF;

  PERFORM public.upsert_device_session(p_device_id, NULL, p_user_id);

  FOR v_row IN
    SELECT public_token FROM public.guest_accesses
    WHERE device_id = p_device_id AND linked_user_id IS NULL
  LOOP
    BEGIN
      PERFORM public.claim_access(v_row.public_token, p_user_id);
      UPDATE public.guest_accesses
      SET linked_user_id = p_user_id, linked_at = NOW()
      WHERE device_id = p_device_id AND public_token = v_row.public_token;
      v_linked := v_linked + 1;
    EXCEPTION WHEN OTHERS THEN
      v_errors := v_errors + 1;
    END;
  END LOOP;

  PERFORM public.reconcile_user_wallet(p_user_id);

  INSERT INTO public.auth_sessions (user_id, device_id, channel, is_new_user, metadata)
  VALUES (p_user_id, p_device_id, 'email', FALSE, jsonb_build_object('action', 'link_guest_accesses', 'linked', v_linked));

  RETURN jsonb_build_object('linked', v_linked, 'errors', v_errors);
END;
$$;

CREATE OR REPLACE FUNCTION public.log_auth_session(
  p_user_id UUID,
  p_device_id TEXT,
  p_channel public.otp_channel,
  p_is_new_user BOOLEAN DEFAULT FALSE,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.auth_sessions (user_id, device_id, channel, is_new_user, metadata)
  VALUES (p_user_id, p_device_id, p_channel, p_is_new_user, p_metadata)
  RETURNING id INTO v_id;
  PERFORM public.upsert_device_session(p_device_id, NULL, p_user_id);
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.activate_scanner_temp_session(
  p_code TEXT,
  p_device_id TEXT,
  p_device_fingerprint TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code public.event_scanner_codes%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_token TEXT;
  v_expires TIMESTAMPTZ;
  v_session_id UUID;
BEGIN
  IF p_code IS NULL OR trim(p_code) = '' OR p_device_id IS NULL THEN
    RAISE EXCEPTION 'invalid_params';
  END IF;

  SELECT * INTO v_code FROM public.event_scanner_codes
  WHERE upper(trim(code)) = upper(trim(p_code))
    AND is_active = TRUE
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'scanner_code_invalid';
  END IF;

  IF v_code.expires_at IS NOT NULL AND v_code.expires_at < NOW() THEN
    RAISE EXCEPTION 'scanner_code_expired';
  END IF;

  IF v_code.session_count >= v_code.max_sessions THEN
    RAISE EXCEPTION 'scanner_code_exhausted';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_code.event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  -- Expire anciennes sessions actives sur cet appareil
  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE device_id = p_device_id AND is_active = TRUE;

  v_token := encode(gen_random_bytes(24), 'hex');
  v_expires := NOW() + INTERVAL '12 hours';

  INSERT INTO public.scanner_temporary_sessions (
    session_token, event_id, activation_code_id, device_id, device_fingerprint, gate_code, expires_at
  ) VALUES (
    v_token, v_code.event_id, v_code.id, p_device_id, p_device_fingerprint, v_code.gate_code, v_expires
  )
  RETURNING id INTO v_session_id;

  UPDATE public.event_scanner_codes SET session_count = session_count + 1 WHERE id = v_code.id;

  RETURN jsonb_build_object(
    'sessionId', v_session_id,
    'sessionToken', v_token,
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', v_code.gate_code,
    'expiresAt', v_expires
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_scanner_temp_session_context(
  p_session_token TEXT,
  p_device_id TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
  v_event public.events%ROWTYPE;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token
    AND device_id = p_device_id
    AND is_active = TRUE
    AND expires_at > NOW()
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'scanner_session_invalid';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;

  RETURN jsonb_build_object(
    'sessionId', v_sess.id,
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', v_sess.gate_code,
    'expiresAt', v_sess.expires_at,
    'agentName', 'Scanner terrain'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_access_scan_temp(
  p_session_token TEXT,
  p_device_id TEXT,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
  v_gate public.scanner_gate_code;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token
    AND device_id = p_device_id
    AND is_active = TRUE
    AND expires_at > NOW()
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'scanner_session_invalid';
  END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);

  RETURN public.validate_access_scan(
    v_sess.event_id,
    p_pass_reference,
    v_gate,
    p_device_id,
    NULL
  );
EXCEPTION
  WHEN OTHERS THEN
    IF SQLERRM LIKE '%Unauthorized%' THEN
      -- validate_access_scan exige auth.uid() — fallback scan anonyme
      RAISE EXCEPTION 'scanner_temp_validation_requires_service_role';
    END IF;
    RAISE;
END;
$$;

-- Validation scanner sans JWT : réimplémentation allégée pour sessions temporaires
CREATE OR REPLACE FUNCTION public.validate_access_scan_anon(
  p_session_token TEXT,
  p_device_id TEXT,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
  v_pass RECORD;
  v_event public.events%ROWTYPE;
  v_result public.scan_result;
  v_denial public.scanner_denial_reason;
  v_status TEXT;
  v_display public.scanner_display_status;
  v_scan_id UUID;
  v_gate public.scanner_gate_code;
  v_gate_label TEXT;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);
  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;
  SELECT label INTO v_gate_label FROM public.scanner_gates WHERE event_id = v_sess.event_id AND code = v_gate;
  SELECT * INTO v_pass FROM public.resolve_scan_pass(v_sess.event_id, p_pass_reference);

  IF NOT FOUND THEN
    v_result := 'invalid'; v_denial := 'invalid_qr'; v_status := 'denied'; v_display := 'UNKNOWN';
  ELSIF v_event.ends_at IS NOT NULL AND v_event.ends_at < NOW() THEN
    v_result := 'expired'; v_denial := 'event_ended'; v_status := 'denied'; v_display := 'EXPIRED';
  ELSIF v_pass.scanned_at IS NOT NULL OR v_pass.access_status = 'scanned' THEN
    v_result := 'duplicate'; v_denial := 'already_used'; v_status := 'denied'; v_display := 'USED';
  ELSE
    v_result := 'valid'; v_denial := NULL; v_status := 'validated'; v_display := 'VALID';
    IF v_pass.pass_kind = 'invitation' THEN
      UPDATE public.invitations SET status = 'scanned', scanned_at = NOW() WHERE id = v_pass.access_id;
    ELSE
      UPDATE public.tickets SET scanned_at = NOW(), status = 'used' WHERE id = v_pass.access_id;
    END IF;
  END IF;

  INSERT INTO public.scans (
    event_id, scanner_id, pass_reference, result, access_id, pass_kind,
    gate_code, denial_reason, device_id, guest_first_name, guest_last_name, access_type_label, metadata
  ) VALUES (
    v_sess.event_id,
    COALESCE(
      (SELECT created_by FROM public.event_scanner_codes WHERE id = v_sess.activation_code_id),
      v_event.organizer_id
    ),
    trim(p_pass_reference), v_result, v_pass.access_id, v_pass.pass_kind,
    v_gate, v_denial, p_device_id, v_pass.first_name, v_pass.last_name, v_pass.access_type_label,
    jsonb_build_object('temp_session', v_sess.id, 'display_status', v_display, 'validation_status', v_status)
  )
  RETURNING id INTO v_scan_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'firstName', COALESCE(v_pass.first_name, ''),
    'lastName', COALESCE(v_pass.last_name, ''),
    'eventTitle', v_event.title,
    'gateCode', v_gate,
    'gateLabel', COALESCE(v_gate_label, v_gate::TEXT)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.expire_scanner_temp_sessions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE is_active = TRUE AND expires_at <= NOW();
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_otp_rate_limit(TEXT, public.otp_channel, TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_otp_attempt(TEXT, public.otp_channel, TEXT, TEXT, BOOLEAN, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_device_session(TEXT, TEXT, UUID, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_guest_access(TEXT, public.guest_access_kind, TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_guest_access_summary(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.link_guest_accesses_to_user(TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_auth_session(UUID, TEXT, public.otp_channel, BOOLEAN, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.activate_scanner_temp_session(TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_scanner_temp_session_context(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_scanner_temp_sessions() TO authenticated;
