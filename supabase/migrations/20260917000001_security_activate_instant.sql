-- Activation code Sécurité Jour J : sans inscription, scan immédiat (auto-approved).
-- Antifraude = siège payé + code INV-SEC + 1 appareil (pas le seul fait d’avoir l’app).

CREATE OR REPLACE FUNCTION public.activate_security_jour_j_code(
  p_code TEXT,
  p_device_id TEXT,
  p_device_fingerprint TEXT DEFAULT NULL,
  p_device_label TEXT DEFAULT NULL,
  p_app_version TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_code public.event_scanner_codes%ROWTYPE;
  v_seat public.security_scanner_seats%ROWTYPE;
  v_member public.team_members%ROWTYPE;
  v_staff public.event_staff%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_token TEXT;
  v_expires TIMESTAMPTZ;
  v_session_id UUID;
  v_gates public.scanner_gate_code[];
  v_gate_label TEXT;
  v_label TEXT;
  v_uid UUID := auth.uid();
BEGIN
  IF p_code IS NULL OR trim(p_code) = '' OR p_device_id IS NULL OR trim(p_device_id) = '' THEN
    RAISE EXCEPTION 'invalid_params';
  END IF;

  SELECT * INTO v_code FROM public.event_scanner_codes
  WHERE upper(trim(code)) = upper(trim(p_code))
    AND is_active = TRUE
    AND revoked_at IS NULL
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_code_invalid'; END IF;
  IF v_code.team_member_id IS NULL THEN
    RAISE EXCEPTION 'scanner_code_not_security';
  END IF;

  IF v_code.expires_at IS NOT NULL AND v_code.expires_at < NOW() THEN
    RAISE EXCEPTION 'scanner_code_expired';
  END IF;

  SELECT * INTO v_seat FROM public.security_scanner_seats
  WHERE team_member_id = v_code.team_member_id
    AND revoked_at IS NULL
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'security_seat_required';
  END IF;

  -- 1 appareil actif max pour ce code / membre
  IF EXISTS (
    SELECT 1 FROM public.scanner_temporary_sessions sts
    WHERE sts.activation_code_id = v_code.id
      AND sts.is_active = TRUE
      AND sts.expires_at > NOW()
      AND sts.approval_status = 'approved'
      AND sts.device_id IS DISTINCT FROM p_device_id
  ) THEN
    RAISE EXCEPTION 'security_device_already_bound';
  END IF;

  -- Réactivation même appareil
  IF EXISTS (
    SELECT 1 FROM public.scanner_temporary_sessions sts
    WHERE sts.activation_code_id = v_code.id
      AND sts.device_id = p_device_id
      AND sts.is_active = TRUE
      AND sts.expires_at > NOW()
      AND sts.approval_status = 'approved'
  ) THEN
    SELECT * INTO v_member FROM public.team_members WHERE id = v_code.team_member_id;
    SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
    SELECT * INTO v_event FROM public.events WHERE id = v_code.event_id;
    SELECT label INTO v_gate_label
    FROM public.scanner_gates
    WHERE event_id = v_code.event_id AND code = v_code.gate_code
    LIMIT 1;

    RETURN (
      SELECT jsonb_build_object(
        'sessionId', sts.id,
        'sessionToken', sts.session_token,
        'eventId', v_code.event_id,
        'eventTitle', v_event.title,
        'gateCode', v_code.gate_code,
        'gateLabel', coalesce(v_gate_label, v_code.gate_code::TEXT),
        'scanLevel', v_code.scan_level,
        'roleLabel', coalesce(v_seat.mission_label, v_code.label),
        'allowedGates', to_jsonb(coalesce(sts.allowed_gates, v_code.allowed_gates)),
        'expiresAt', sts.expires_at,
        'approvalStatus', 'approved',
        'teamMemberId', v_member.id,
        'missionLabel', coalesce(v_seat.mission_label, 'Sécurité'),
        'accessTypeCode', v_code.access_type_code,
        'shareCode', v_code.code
      )
      FROM public.scanner_temporary_sessions sts
      WHERE sts.activation_code_id = v_code.id
        AND sts.device_id = p_device_id
        AND sts.is_active = TRUE
      ORDER BY sts.created_at DESC
      LIMIT 1
    );
  END IF;

  IF v_code.session_count >= v_code.max_sessions THEN
    UPDATE public.scanner_temporary_sessions
    SET is_active = FALSE, ended_at = NOW()
    WHERE activation_code_id = v_code.id AND device_id = p_device_id AND is_active = TRUE;
    UPDATE public.event_scanner_codes
    SET session_count = greatest(session_count - 1, 0)
    WHERE id = v_code.id;
    SELECT * INTO v_code FROM public.event_scanner_codes WHERE id = v_code.id;
    IF v_code.session_count >= v_code.max_sessions THEN
      RAISE EXCEPTION 'scanner_code_exhausted';
    END IF;
  END IF;

  SELECT * INTO v_member FROM public.team_members WHERE id = v_code.team_member_id;
  SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
  SELECT * INTO v_event FROM public.events WHERE id = v_code.event_id;

  -- Lien compte optionnel (si déjà connecté) — jamais obligatoire
  IF v_uid IS NOT NULL THEN
    IF v_staff.user_id IS NULL THEN
      UPDATE public.event_staff SET user_id = v_uid WHERE id = v_staff.id;
    END IF;
    INSERT INTO public.event_roles (event_id, user_id, role)
    VALUES (v_code.event_id, v_uid, 'staff')
    ON CONFLICT DO NOTHING;
  END IF;

  v_gates := coalesce(v_code.allowed_gates, public.gates_for_scan_level(v_code.scan_level));
  v_label := coalesce(
    nullif(trim(p_device_label), ''),
    coalesce(nullif(trim(v_staff.display_name), ''), 'Agent sécurité')
  );

  UPDATE public.scanner_temporary_sessions
  SET is_active = FALSE, ended_at = NOW()
  WHERE device_id = p_device_id AND is_active = TRUE;

  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_expires := coalesce(v_code.expires_at, NOW() + INTERVAL '12 hours');

  INSERT INTO public.scanner_temporary_sessions (
    session_token, event_id, activation_code_id, device_id, device_fingerprint,
    gate_code, scan_level, allowed_gates, device_label, app_version, expires_at,
    approval_status, approved_at
  ) VALUES (
    v_token, v_code.event_id, v_code.id, p_device_id, p_device_fingerprint,
    v_code.gate_code, v_code.scan_level, v_gates, v_label, p_app_version, v_expires,
    'approved'::public.scanner_session_approval_status,
    NOW()
  )
  RETURNING id INTO v_session_id;

  UPDATE public.event_scanner_codes SET session_count = session_count + 1 WHERE id = v_code.id;

  INSERT INTO public.scan_devices (device_id, label, last_seen_at, metadata)
  VALUES (
    p_device_id,
    v_label,
    NOW(),
    jsonb_build_object(
      'eventId', v_event.id,
      'scanLevel', v_code.scan_level,
      'teamMemberId', v_member.id,
      'securitySeat', TRUE,
      'instant', TRUE
    )
  )
  ON CONFLICT (device_id) DO UPDATE SET
    label = EXCLUDED.label,
    last_seen_at = NOW(),
    metadata = coalesce(scan_devices.metadata, '{}'::JSONB) || EXCLUDED.metadata;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, device_id, metadata)
  VALUES (
    v_code.event_id, v_code.id, 'activated', v_uid, p_device_id,
    jsonb_build_object('sessionId', v_session_id, 'teamMemberId', v_member.id, 'instant', TRUE)
  );

  SELECT label INTO v_gate_label
  FROM public.scanner_gates
  WHERE event_id = v_code.event_id AND code = v_code.gate_code
  LIMIT 1;

  IF v_member.member_status IN ('invited', 'offline') THEN
    UPDATE public.team_members
    SET member_status = 'active', activated_at = coalesce(activated_at, NOW()), updated_at = NOW()
    WHERE id = v_member.id;
  END IF;

  RETURN jsonb_build_object(
    'sessionId', v_session_id,
    'sessionToken', v_token,
    'eventId', v_code.event_id,
    'eventTitle', v_event.title,
    'gateCode', v_code.gate_code,
    'gateLabel', coalesce(v_gate_label, v_code.gate_code::TEXT),
    'scanLevel', v_code.scan_level,
    'roleLabel', coalesce(v_seat.mission_label, v_code.label),
    'allowedGates', to_jsonb(v_gates),
    'expiresAt', v_expires,
    'approvalStatus', 'approved',
    'teamMemberId', v_member.id,
    'missionLabel', coalesce(v_seat.mission_label, 'Sécurité'),
    'accessTypeCode', v_code.access_type_code,
    'shareCode', v_code.code
  );
END;
$$;
GRANT EXECUTE ON FUNCTION public.activate_security_jour_j_code(TEXT, TEXT, TEXT, TEXT, TEXT)
  TO anon, authenticated;
COMMENT ON FUNCTION public.activate_security_jour_j_code IS
  'Code Jour J Sécurité : sans inscription, session approved immédiatement, 1 appareil, siège payé requis.';
