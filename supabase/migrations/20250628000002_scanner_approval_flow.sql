-- Scanner terrain : approbation organisateur avant scan

DO $$ BEGIN
  CREATE TYPE public.scanner_session_approval_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.scanner_temporary_sessions
  ADD COLUMN IF NOT EXISTS approval_status public.scanner_session_approval_status NOT NULL DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;

UPDATE public.scanner_temporary_sessions
SET approval_status = 'approved'
WHERE approval_status IS NULL OR approval_status = 'approved';

ALTER TABLE public.scanner_share_logs
  DROP CONSTRAINT IF EXISTS scanner_share_logs_action_check;

ALTER TABLE public.scanner_share_logs
  ADD CONSTRAINT scanner_share_logs_action_check
  CHECK (action IN ('created', 'activated', 'revoked', 'expired', 'pending', 'approved', 'rejected'));

CREATE OR REPLACE FUNCTION public.activate_scanner_temp_session(
  p_code TEXT,
  p_device_id TEXT,
  p_device_fingerprint TEXT DEFAULT NULL,
  p_device_label TEXT DEFAULT NULL,
  p_app_version TEXT DEFAULT NULL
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
  v_gates public.scanner_gate_code[];
  v_gate_label TEXT;
  v_label TEXT;
BEGIN
  IF p_code IS NULL OR trim(p_code) = '' OR p_device_id IS NULL THEN
    RAISE EXCEPTION 'invalid_params';
  END IF;

  SELECT * INTO v_code FROM public.event_scanner_codes
  WHERE upper(trim(code)) = upper(trim(p_code))
    AND is_active = TRUE
    AND revoked_at IS NULL
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_code_invalid'; END IF;

  IF v_code.expires_at IS NOT NULL AND v_code.expires_at < NOW() THEN
    RAISE EXCEPTION 'scanner_code_expired';
  END IF;

  IF v_code.session_count >= v_code.max_sessions THEN
    RAISE EXCEPTION 'scanner_code_exhausted';
  END IF;

  IF v_code.signature IS NOT NULL AND v_code.signature <>
    public.compute_scanner_code_signature(v_code.code, v_code.event_id, v_code.expires_at) THEN
    RAISE EXCEPTION 'scanner_code_tampered';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_code.event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  v_gates := coalesce(v_code.allowed_gates, public.gates_for_scan_level(v_code.scan_level));
  v_label := coalesce(nullif(trim(p_device_label), ''), 'Téléphone staff');

  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE device_id = p_device_id AND is_active = TRUE;

  v_token := encode(gen_random_bytes(24), 'hex');
  v_expires := coalesce(v_code.expires_at, NOW() + INTERVAL '12 hours');

  INSERT INTO public.scanner_temporary_sessions (
    session_token, event_id, activation_code_id, device_id, device_fingerprint,
    gate_code, scan_level, allowed_gates, device_label, app_version, expires_at,
    approval_status
  ) VALUES (
    v_token, v_code.event_id, v_code.id, p_device_id, p_device_fingerprint,
    v_code.gate_code, v_code.scan_level, v_gates, v_label, p_app_version, v_expires,
    'pending'::public.scanner_session_approval_status
  )
  RETURNING id INTO v_session_id;

  UPDATE public.event_scanner_codes SET session_count = session_count + 1 WHERE id = v_code.id;

  INSERT INTO public.scan_devices (device_id, label, last_seen_at, metadata)
  VALUES (
    p_device_id,
    v_label,
    NOW(),
    jsonb_build_object('eventId', v_event.id, 'scanLevel', v_code.scan_level, 'pending', TRUE)
  )
  ON CONFLICT (device_id) DO UPDATE SET
    label = coalesce(EXCLUDED.label, scan_devices.label),
    last_seen_at = NOW(),
    metadata = scan_devices.metadata || EXCLUDED.metadata;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, device_id, metadata)
  VALUES (
    v_event.id, v_code.id, 'pending', p_device_id,
    jsonb_build_object('sessionId', v_session_id, 'deviceLabel', v_label)
  );

  IF v_event.organizer_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, payload)
    VALUES (
      v_event.organizer_id,
      'scanner_join_request',
      'Demande scanner',
      v_label || ' · ' || coalesce(v_code.label, 'Accueil'),
      jsonb_build_object(
        'eventId', v_event.id,
        'sessionId', v_session_id,
        'deviceLabel', v_label,
        'roleLabel', coalesce(v_code.label, 'Accueil')
      )
    );
  END IF;

  SELECT label INTO v_gate_label FROM public.scanner_gates
  WHERE event_id = v_code.event_id AND code = v_code.gate_code;

  RETURN jsonb_build_object(
    'sessionId', v_session_id,
    'sessionToken', v_token,
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', v_code.gate_code,
    'gateLabel', coalesce(v_gate_label, v_code.gate_code::TEXT),
    'scanLevel', v_code.scan_level,
    'roleLabel', coalesce(v_code.label, 'Accueil'),
    'allowedGates', to_jsonb(v_gates),
    'expiresAt', v_expires,
    'shareCode', v_code.code,
    'approvalStatus', 'pending'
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
  v_stats JSONB;
  v_gate_label TEXT;
  v_role_label TEXT;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;
  SELECT label INTO v_gate_label FROM public.scanner_gates
  WHERE event_id = v_sess.event_id AND code = v_sess.gate_code;

  SELECT coalesce(c.label, 'Accueil') INTO v_role_label
  FROM public.event_scanner_codes c
  WHERE c.id = v_sess.activation_code_id;

  SELECT jsonb_build_object(
    'scansToday', COUNT(*) FILTER (WHERE result = 'valid'),
    'denied', COUNT(*) FILTER (WHERE result <> 'valid'),
    'lastScanAt', MAX(scanned_at)
  ) INTO v_stats
  FROM public.scans
  WHERE event_id = v_sess.event_id
    AND device_id = p_device_id
    AND scanned_at > NOW() - INTERVAL '24 hours';

  RETURN jsonb_build_object(
    'sessionId', v_sess.id,
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', v_sess.gate_code,
    'gateLabel', coalesce(v_gate_label, v_sess.gate_code::TEXT),
    'scanLevel', v_sess.scan_level,
    'roleLabel', v_role_label,
    'allowedGates', to_jsonb(v_sess.allowed_gates),
    'expiresAt', v_sess.expires_at,
    'agentName', coalesce(v_sess.device_label, 'Scanner terrain'),
    'approvalStatus', v_sess.approval_status::TEXT,
    'stats', v_stats
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_access_scan_anon(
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

  IF v_sess.approval_status IS DISTINCT FROM 'approved'::public.scanner_session_approval_status THEN
    RAISE EXCEPTION 'scanner_session_pending';
  END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);

  IF v_sess.allowed_gates IS NOT NULL AND NOT (v_gate = ANY(v_sess.allowed_gates)) THEN
    RAISE EXCEPTION 'scanner_gate_forbidden';
  END IF;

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
    COALESCE((SELECT created_by FROM public.event_scanner_codes WHERE id = v_sess.activation_code_id), v_event.organizer_id),
    trim(p_pass_reference), v_result, v_pass.access_id, v_pass.pass_kind,
    v_gate, v_denial, p_device_id, v_pass.first_name, v_pass.last_name, v_pass.access_type_label,
    jsonb_build_object('temp_session', v_sess.id, 'display_status', v_display, 'validation_status', v_status, 'scan_level', v_sess.scan_level)
  )
  RETURNING id INTO v_scan_id;

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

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

CREATE OR REPLACE FUNCTION public.approve_scanner_session(p_session_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions WHERE id = p_session_id;
  IF NOT FOUND THEN RETURN FALSE; END IF;

  PERFORM public.assert_event_scanner_manage(v_sess.event_id);

  IF v_sess.approval_status <> 'pending'::public.scanner_session_approval_status THEN
    RAISE EXCEPTION 'scanner_session_not_pending';
  END IF;

  UPDATE public.scanner_temporary_sessions
  SET
    approval_status = 'approved',
    approved_at = NOW(),
    approved_by = auth.uid()
  WHERE id = p_session_id;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, device_id, metadata)
  VALUES (
    v_sess.event_id, v_sess.activation_code_id, 'approved', auth.uid(), v_sess.device_id,
    jsonb_build_object('sessionId', p_session_id)
  );

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.reject_scanner_session(p_session_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.scanner_temporary_sessions%ROWTYPE;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions WHERE id = p_session_id;
  IF NOT FOUND THEN RETURN FALSE; END IF;

  PERFORM public.assert_event_scanner_manage(v_sess.event_id);

  IF v_sess.approval_status <> 'pending'::public.scanner_session_approval_status THEN
    RAISE EXCEPTION 'scanner_session_not_pending';
  END IF;

  UPDATE public.scanner_temporary_sessions
  SET
    approval_status = 'rejected',
    rejected_at = NOW(),
    is_active = FALSE,
    ended_at = NOW()
  WHERE id = p_session_id;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, device_id, metadata)
  VALUES (
    v_sess.event_id, v_sess.activation_code_id, 'rejected', auth.uid(), v_sess.device_id,
    jsonb_build_object('sessionId', p_session_id)
  );

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_event_scanner_devices(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);

  RETURN jsonb_build_object(
    'devices', coalesce((
      SELECT jsonb_agg(row_to_json(d) ORDER BY d.last_scan_at DESC NULLS LAST, d.started_at DESC)
      FROM (
        SELECT
          sts.id AS session_id,
          'temporary'::TEXT AS session_kind,
          sts.device_id,
          coalesce(sts.device_label, 'Appareil terrain') AS device_label,
          sts.gate_code,
          sts.scan_level,
          sts.is_active,
          sts.approval_status::TEXT AS approval_status,
          sts.expires_at,
          sts.last_scan_at,
          sts.created_at AS started_at,
          sts.app_version,
          c.code AS activation_code,
          coalesce(c.label, 'Accueil') AS role_label
        FROM public.scanner_temporary_sessions sts
        LEFT JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
        WHERE sts.event_id = p_event_id
          AND sts.is_active = TRUE
          AND sts.expires_at > NOW()
        UNION ALL
        SELECT
          ss.id,
          'authenticated'::TEXT,
          ss.device_id,
          coalesce(p.full_name, 'Agent connecté'),
          ss.gate_code,
          'standard'::public.scanner_access_level,
          ss.is_active,
          'approved'::TEXT,
          NULL::TIMESTAMPTZ,
          NULL::TIMESTAMPTZ,
          ss.started_at,
          NULL::TEXT,
          NULL::TEXT,
          'Organisateur'
        FROM public.scan_sessions ss
        LEFT JOIN public.profiles p ON p.id = ss.scanner_user_id
        WHERE ss.event_id = p_event_id AND ss.is_active = TRUE
      ) d
    ), '[]'::JSONB)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.activate_scanner_temp_session(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_scanner_temp_session_context(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.approve_scanner_session(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_scanner_session(UUID) TO authenticated;
