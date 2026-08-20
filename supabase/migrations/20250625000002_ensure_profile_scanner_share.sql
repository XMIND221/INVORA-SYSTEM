-- Génération code scanner : profil auth garanti + search_path extensions (pgcrypto)

CREATE OR REPLACE FUNCTION public.ensure_auth_profile()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, primary_role, active_role)
  SELECT
    u.id,
    u.email,
    COALESCE(u.raw_user_meta_data ->> 'full_name', NULL),
    COALESCE((u.raw_user_meta_data ->> 'primary_role')::public.user_role, 'organisateur'),
    COALESCE((u.raw_user_meta_data ->> 'active_role')::public.user_role, 'organisateur')
  FROM auth.users u
  WHERE u.id = v_uid
  ON CONFLICT (id) DO NOTHING;

  RETURN v_uid;
END;
$$;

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
SET search_path = public, extensions
AS $$
DECLARE
  v_code TEXT;
  v_expires TIMESTAMPTZ;
  v_gates public.scanner_gate_code[];
  v_id UUID;
  v_sig TEXT;
  v_link TEXT;
  v_created_by UUID;
BEGIN
  v_created_by := public.ensure_auth_profile();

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

GRANT EXECUTE ON FUNCTION public.ensure_auth_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_event_scanner_share(UUID, public.scanner_access_level, public.scanner_gate_code, INTEGER, INTEGER, TEXT) TO authenticated;
