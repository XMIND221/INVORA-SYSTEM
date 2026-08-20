-- Correction scanner : FK profiles sur created_by / actor_id + signatures pgcrypto

CREATE OR REPLACE FUNCTION public.create_event_scanner_share(
  p_event_id UUID,
  p_scan_level public.scanner_access_level DEFAULT 'standard',
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_expires_hours INTEGER DEFAULT 24,
  p_max_sessions INTEGER DEFAULT 50,
  p_label TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
  v_expires TIMESTAMPTZ;
  v_gates public.scanner_gate_code[];
  v_id UUID;
  v_sig TEXT;
  v_link TEXT;
  v_created_by UUID := public.safe_auth_profile_id();
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);
  PERFORM public.ensure_event_scanner_gates(p_event_id);

  v_code := 'INV-SCAN-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 6));
  v_expires := NOW() + make_interval(hours => greatest(p_expires_hours, 1));
  v_gates := public.gates_for_scan_level(p_scan_level);

  INSERT INTO public.event_scanner_codes (
    event_id, code, label, gate_code, scan_level, allowed_gates,
    expires_at, max_sessions, created_by
  ) VALUES (
    p_event_id,
    v_code,
    coalesce(p_label, (SELECT label FROM public.scanner_zone_access WHERE scan_level = p_scan_level)),
    p_gate_code,
    p_scan_level,
    v_gates,
    v_expires,
    greatest(p_max_sessions, 1),
    v_created_by
  )
  RETURNING id INTO v_id;

  v_sig := public.compute_scanner_code_signature(v_code, p_event_id, v_expires);
  v_link := 'invora://public/scanner?code=' || v_code;

  UPDATE public.event_scanner_codes
  SET signature = v_sig, share_link = v_link
  WHERE id = v_id;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, metadata)
  VALUES (p_event_id, v_id, 'created', v_created_by, jsonb_build_object('scanLevel', p_scan_level));

  RETURN jsonb_build_object(
    'id', v_id,
    'code', v_code,
    'signature', v_sig,
    'shareLink', v_link,
    'scanLevel', p_scan_level,
    'gateCode', p_gate_code,
    'allowedGates', to_jsonb(v_gates),
    'expiresAt', v_expires,
    'maxSessions', p_max_sessions,
    'sessionCount', 0,
    'isActive', TRUE,
    'label', coalesce(p_label, (SELECT label FROM public.scanner_zone_access WHERE scan_level = p_scan_level))
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_event_scanner_share(p_code_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code public.event_scanner_codes%ROWTYPE;
  v_actor UUID := public.safe_auth_profile_id();
BEGIN
  SELECT * INTO v_code FROM public.event_scanner_codes WHERE id = p_code_id;
  IF NOT FOUND THEN RETURN FALSE; END IF;

  PERFORM public.assert_event_scanner_manage(v_code.event_id);

  UPDATE public.event_scanner_codes
  SET is_active = FALSE, revoked_at = NOW()
  WHERE id = p_code_id;

  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE activation_code_id = p_code_id AND is_active = TRUE;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id)
  VALUES (v_code.event_id, p_code_id, 'revoked', v_actor);

  RETURN TRUE;
END;
$$;

-- Codes générés avant le fix extensions.digest → réaligner les signatures
UPDATE public.event_scanner_codes c
SET signature = public.compute_scanner_code_signature(c.code, c.event_id, c.expires_at)
WHERE c.signature IS NOT NULL
  AND c.is_active = TRUE
  AND c.revoked_at IS NULL;

GRANT EXECUTE ON FUNCTION public.create_event_scanner_share(UUID, public.scanner_access_level, public.scanner_gate_code, INTEGER, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_event_scanner_share(UUID) TO authenticated;
