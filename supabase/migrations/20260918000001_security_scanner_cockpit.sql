-- Sécurité Jour J : code → espace scanner sans signup ; orga active/désactive ;
-- fiche scans par membre ; rapport agrégé.

ALTER TABLE public.security_scanner_seats
  ADD COLUMN IF NOT EXISTS scanner_enabled BOOLEAN NOT NULL DEFAULT TRUE;

COMMENT ON COLUMN public.security_scanner_seats.scanner_enabled IS
  'Orga peut activer/désactiver le droit de scan de cet agent (après entrée du code).';

-- ---------------------------------------------------------------------------
-- Activation code : sans compte, session approved immédiatement
-- ---------------------------------------------------------------------------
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
  v_approval public.scanner_session_approval_status;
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

  IF EXISTS (
    SELECT 1 FROM public.scanner_temporary_sessions sts
    WHERE sts.activation_code_id = v_code.id
      AND sts.is_active = TRUE
      AND sts.expires_at > NOW()
      AND sts.device_id IS DISTINCT FROM p_device_id
  ) THEN
    RAISE EXCEPTION 'security_device_already_bound';
  END IF;

  IF v_code.session_count >= v_code.max_sessions
     AND NOT EXISTS (
       SELECT 1 FROM public.scanner_temporary_sessions sts
       WHERE sts.activation_code_id = v_code.id
         AND sts.device_id = p_device_id
         AND sts.is_active = TRUE
     )
  THEN
    IF EXISTS (
      SELECT 1 FROM public.scanner_temporary_sessions sts
      WHERE sts.activation_code_id = v_code.id
        AND sts.device_id = p_device_id
    ) THEN
      UPDATE public.scanner_temporary_sessions
      SET is_active = FALSE, ended_at = NOW()
      WHERE activation_code_id = v_code.id AND device_id = p_device_id AND is_active = TRUE;
      UPDATE public.event_scanner_codes
      SET session_count = greatest(session_count - 1, 0)
      WHERE id = v_code.id;
      SELECT * INTO v_code FROM public.event_scanner_codes WHERE id = v_code.id;
    ELSE
      RAISE EXCEPTION 'scanner_code_exhausted';
    END IF;
  END IF;

  SELECT * INTO v_member FROM public.team_members WHERE id = v_code.team_member_id;
  SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
  SELECT * INTO v_event FROM public.events WHERE id = v_code.event_id;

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

  -- Code valide → accès espace ; orga coupe via scanner_enabled
  v_approval := CASE
    WHEN coalesce(v_seat.scanner_enabled, TRUE) THEN 'approved'::public.scanner_session_approval_status
    ELSE 'pending'::public.scanner_session_approval_status
  END;

  INSERT INTO public.scanner_temporary_sessions (
    session_token, event_id, activation_code_id, device_id, device_fingerprint,
    gate_code, scan_level, allowed_gates, device_label, app_version, expires_at,
    approval_status,
    approved_at
  ) VALUES (
    v_token, v_code.event_id, v_code.id, p_device_id, p_device_fingerprint,
    v_code.gate_code, v_code.scan_level, v_gates, v_label, p_app_version, v_expires,
    v_approval,
    CASE WHEN v_approval = 'approved' THEN NOW() ELSE NULL END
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
      'scannerEnabled', v_seat.scanner_enabled
    )
  )
  ON CONFLICT (device_id) DO UPDATE SET
    label = EXCLUDED.label,
    last_seen_at = NOW(),
    metadata = coalesce(scan_devices.metadata, '{}'::JSONB) || EXCLUDED.metadata;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, device_id, metadata)
  VALUES (
    v_code.event_id, v_code.id,
    CASE WHEN v_approval = 'approved' THEN 'activated' ELSE 'pending' END,
    v_uid, p_device_id,
    jsonb_build_object('sessionId', v_session_id, 'teamMemberId', v_member.id)
  );

  SELECT label INTO v_gate_label
  FROM public.scanner_gates
  WHERE event_id = v_code.event_id AND code = v_code.gate_code
  LIMIT 1;

  IF v_member.member_status = 'invited' THEN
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
    'approvalStatus', v_approval::TEXT,
    'scannerEnabled', coalesce(v_seat.scanner_enabled, TRUE),
    'teamMemberId', v_member.id,
    'missionLabel', coalesce(v_seat.mission_label, 'Sécurité'),
    'accessTypeCode', v_code.access_type_code,
    'shareCode', v_code.code
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- Toggle orga
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_security_scanner_enabled(
  p_team_member_id UUID,
  p_enabled BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seat public.security_scanner_seats%ROWTYPE;
  v_code_id UUID;
BEGIN
  SELECT * INTO v_seat FROM public.security_scanner_seats
  WHERE team_member_id = p_team_member_id
    AND revoked_at IS NULL
  ORDER BY paid_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'security_seat_required';
  END IF;

  PERFORM public.assert_event_scanner_manage(v_seat.event_id);

  UPDATE public.security_scanner_seats
  SET scanner_enabled = coalesce(p_enabled, FALSE)
  WHERE id = v_seat.id
  RETURNING * INTO v_seat;

  v_code_id := v_seat.scanner_code_id;

  IF v_code_id IS NOT NULL THEN
    IF v_seat.scanner_enabled THEN
      UPDATE public.scanner_temporary_sessions
      SET
        approval_status = 'approved',
        approved_at = NOW(),
        approved_by = auth.uid(),
        rejected_at = NULL
      WHERE activation_code_id = v_code_id
        AND is_active = TRUE
        AND expires_at > NOW();
    ELSE
      UPDATE public.scanner_temporary_sessions
      SET
        approval_status = 'pending',
        approved_at = NULL
      WHERE activation_code_id = v_code_id
        AND is_active = TRUE;
    END IF;

    INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, metadata)
    VALUES (
      v_seat.event_id, v_code_id,
      CASE WHEN v_seat.scanner_enabled THEN 'approved' ELSE 'pending' END,
      auth.uid(),
      jsonb_build_object('teamMemberId', p_team_member_id, 'scannerEnabled', v_seat.scanner_enabled)
    );
  END IF;

  RETURN jsonb_build_object(
    'teamMemberId', p_team_member_id,
    'scannerEnabled', v_seat.scanner_enabled,
    'seatId', v_seat.id
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- Roster Sécurité
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.list_security_scanner_roster(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NOT (
    public.has_event_role(p_event_id, ARRAY['owner', 'organizer', 'staff'])
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = p_event_id AND e.organizer_id = auth.uid())
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  RETURN COALESCE(
    (
      SELECT jsonb_agg(row_to_json(r) ORDER BY r."createdAt" DESC)
      FROM (
        SELECT
          tm.id AS "memberId",
          coalesce(nullif(trim(es.display_name), ''), 'Agent sécurité') AS "displayName",
          es.phone AS phone,
          seat.access_type_code AS "accessTypeCode",
          seat.access_type_label AS "accessTypeLabel",
          seat.mission_label AS "missionLabel",
          seat.scanner_enabled AS "scannerEnabled",
          seat.id AS "seatId",
          c.code AS "jourJCode",
          c.share_link AS "jourJShareLink",
          c.id AS "jourJCodeId",
          tm.member_status AS "memberStatus",
          seat.paid_at AS "createdAt",
          (
            SELECT count(*)::INTEGER FROM public.scans s
            WHERE s.event_id = p_event_id
              AND (
                s.metadata->>'teamMemberId' = tm.id::TEXT
                OR s.device_id IN (
                  SELECT sts.device_id FROM public.scanner_temporary_sessions sts
                  WHERE sts.activation_code_id = c.id
                )
              )
          ) AS "scanCount",
          (
            SELECT count(*)::INTEGER FROM public.scans s
            WHERE s.event_id = p_event_id
              AND s.result = 'valid'
              AND (
                s.metadata->>'teamMemberId' = tm.id::TEXT
                OR s.device_id IN (
                  SELECT sts.device_id FROM public.scanner_temporary_sessions sts
                  WHERE sts.activation_code_id = c.id
                )
              )
          ) AS "validCount",
          EXISTS (
            SELECT 1 FROM public.scanner_temporary_sessions sts
            WHERE sts.activation_code_id = c.id
              AND sts.is_active = TRUE
              AND sts.expires_at > NOW()
          ) AS "deviceLinked"
        FROM public.security_scanner_seats seat
        JOIN public.team_members tm ON tm.id = seat.team_member_id
        JOIN public.event_staff es ON es.id = tm.staff_id
        LEFT JOIN public.event_scanner_codes c ON c.id = seat.scanner_code_id
        WHERE seat.event_id = p_event_id
          AND seat.revoked_at IS NULL
      ) r
    ),
    '[]'::JSONB
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- Scans d’un membre
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_security_member_scans(
  p_team_member_id UUID,
  p_limit INTEGER DEFAULT 100
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seat public.security_scanner_seats%ROWTYPE;
  v_code_id UUID;
BEGIN
  SELECT * INTO v_seat FROM public.security_scanner_seats
  WHERE team_member_id = p_team_member_id
  ORDER BY paid_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN '[]'::JSONB;
  END IF;

  PERFORM public.assert_event_scanner_manage(v_seat.event_id);
  v_code_id := v_seat.scanner_code_id;

  RETURN COALESCE(
    (
      SELECT jsonb_agg(row_to_json(h) ORDER BY h.at DESC)
      FROM (
        SELECT
          s.id,
          s.scanned_at AS at,
          s.gate_code AS "gateCode",
          CASE WHEN s.result = 'valid' THEN 'validated' ELSE 'denied' END AS status,
          s.denial_reason AS "denialReason",
          trim(coalesce(s.guest_first_name, '') || ' ' || coalesce(s.guest_last_name, '')) AS "guestName",
          coalesce(s.access_type_label, '—') AS "accessTypeLabel",
          s.pass_reference AS "passReference",
          s.metadata->>'display_status' AS "displayStatus",
          s.device_id AS "deviceId"
        FROM public.scans s
        WHERE s.event_id = v_seat.event_id
          AND (
            s.metadata->>'teamMemberId' = p_team_member_id::TEXT
            OR (
              v_code_id IS NOT NULL
              AND s.device_id IN (
                SELECT sts.device_id FROM public.scanner_temporary_sessions sts
                WHERE sts.activation_code_id = v_code_id
              )
            )
            OR (
              v_code_id IS NOT NULL
              AND s.metadata->>'temp_session' IN (
                SELECT sts.id::TEXT FROM public.scanner_temporary_sessions sts
                WHERE sts.activation_code_id = v_code_id
              )
            )
          )
        ORDER BY s.scanned_at DESC
        LIMIT greatest(coalesce(p_limit, 100), 1)
      ) h
    ),
    '[]'::JSONB
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- Rapport
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_security_scan_report(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_agents INTEGER;
  v_enabled INTEGER;
  v_linked INTEGER;
  v_scans INTEGER;
  v_valid INTEGER;
  v_denied INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NOT (
    public.has_event_role(p_event_id, ARRAY['owner', 'organizer', 'staff'])
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = p_event_id AND e.organizer_id = auth.uid())
  ) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT count(*)::INTEGER INTO v_agents
  FROM public.security_scanner_seats
  WHERE event_id = p_event_id AND revoked_at IS NULL;

  SELECT count(*)::INTEGER INTO v_enabled
  FROM public.security_scanner_seats
  WHERE event_id = p_event_id AND revoked_at IS NULL AND scanner_enabled = TRUE;

  SELECT count(DISTINCT sts.device_id)::INTEGER INTO v_linked
  FROM public.scanner_temporary_sessions sts
  JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
  WHERE sts.event_id = p_event_id
    AND c.team_member_id IS NOT NULL
    AND sts.is_active = TRUE
    AND sts.expires_at > NOW();

  SELECT count(*)::INTEGER INTO v_scans
  FROM public.scans s
  WHERE s.event_id = p_event_id
    AND (
      s.metadata ? 'teamMemberId'
      OR s.metadata ? 'temp_session'
      OR s.device_id IN (
        SELECT sts.device_id FROM public.scanner_temporary_sessions sts
        JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
        WHERE sts.event_id = p_event_id AND c.team_member_id IS NOT NULL
      )
    );

  SELECT count(*)::INTEGER INTO v_valid
  FROM public.scans s
  WHERE s.event_id = p_event_id
    AND s.result = 'valid'
    AND (
      s.metadata ? 'teamMemberId'
      OR s.metadata ? 'temp_session'
      OR s.device_id IN (
        SELECT sts.device_id FROM public.scanner_temporary_sessions sts
        JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
        WHERE sts.event_id = p_event_id AND c.team_member_id IS NOT NULL
      )
    );

  v_denied := greatest(v_scans - v_valid, 0);

  RETURN jsonb_build_object(
    'agents', v_agents,
    'enabled', v_enabled,
    'devicesLinked', v_linked,
    'scans', v_scans,
    'validated', v_valid,
    'denied', v_denied
  );
END;
$$;

-- Garde-fou scan : siège désactivé → refus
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
  v_code public.event_scanner_codes%ROWTYPE;
  v_gate public.scanner_gate_code;
  v_result JSONB;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  IF v_sess.approval_status IS DISTINCT FROM 'approved'::public.scanner_session_approval_status THEN
    RAISE EXCEPTION 'scanner_session_pending';
  END IF;

  SELECT * INTO v_code FROM public.event_scanner_codes WHERE id = v_sess.activation_code_id;

  IF v_code.team_member_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.security_scanner_seats s
      WHERE s.scanner_code_id = v_code.id
        AND s.revoked_at IS NULL
        AND s.scanner_enabled = TRUE
    ) THEN
      RAISE EXCEPTION 'security_scanner_disabled';
    END IF;
  END IF;

  v_gate := COALESCE(p_gate_code, v_sess.gate_code);

  IF v_sess.allowed_gates IS NOT NULL AND NOT (v_gate = ANY(v_sess.allowed_gates)) THEN
    RAISE EXCEPTION 'scanner_gate_forbidden';
  END IF;

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

  IF public.is_team_scan_reference(p_pass_reference) THEN
    v_result := public.validate_team_member_scan(v_sess.event_id, p_pass_reference, v_gate, p_device_id);
  ELSIF public.is_ticket_party_reference(p_pass_reference) THEN
    v_result := public.consume_ticket_party_arm(
      v_sess.event_id, p_pass_reference, v_gate, p_device_id, NULL, p_session_token
    );
  ELSE
    v_result := public.validate_pass(
      v_sess.event_id, p_pass_reference, v_gate, p_device_id, NULL, p_session_token
    );
  END IF;

  IF (v_result ? 'scanId') AND (v_result->>'scanId') ~* '^[0-9a-f-]{36}$' THEN
    UPDATE public.scans s
    SET metadata = coalesce(s.metadata, '{}'::JSONB) || jsonb_build_object(
      'temp_session', v_sess.id,
      'deviceLabel', v_sess.device_label,
      'teamMemberId', v_code.team_member_id,
      'accessTypeCode', v_code.access_type_code,
      'scanLevel', v_sess.scan_level,
      'roleLabel', v_code.label
    )
    WHERE s.id = (v_result->>'scanId')::UUID;
  END IF;

  RETURN v_result || jsonb_build_object(
    'deviceLabel', v_sess.device_label,
    'sessionId', v_sess.id,
    'teamMemberId', v_code.team_member_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.activate_security_jour_j_code(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_security_scanner_enabled(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_security_scanner_roster(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_security_member_scans(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_security_scan_report(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) TO anon, authenticated;

-- Contexte session : remonter scannerEnabled pour l’agent (coupure live)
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
  v_share_code TEXT;
  v_scanner_enabled BOOLEAN;
BEGIN
  SELECT * INTO v_sess FROM public.scanner_temporary_sessions
  WHERE session_token = p_session_token AND device_id = p_device_id
    AND is_active = TRUE AND expires_at > NOW()
  LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'scanner_session_invalid'; END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_sess.event_id;
  SELECT label INTO v_gate_label FROM public.scanner_gates
  WHERE event_id = v_sess.event_id AND code = v_sess.gate_code;

  SELECT coalesce(c.label, 'Accueil'), c.code
  INTO v_role_label, v_share_code
  FROM public.event_scanner_codes c
  WHERE c.id = v_sess.activation_code_id;

  SELECT coalesce(s.scanner_enabled, TRUE) INTO v_scanner_enabled
  FROM public.security_scanner_seats s
  WHERE s.scanner_code_id = v_sess.activation_code_id
    AND s.revoked_at IS NULL
  ORDER BY s.paid_at DESC
  LIMIT 1;

  IF v_scanner_enabled IS NULL THEN
    v_scanner_enabled := TRUE;
  END IF;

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
    'shareCode', v_share_code,
    'allowedGates', to_jsonb(v_sess.allowed_gates),
    'expiresAt', v_sess.expires_at,
    'agentName', coalesce(v_sess.device_label, 'Scanner terrain'),
    'approvalStatus', v_sess.approval_status::TEXT,
    'scannerEnabled', v_scanner_enabled,
    'stats', v_stats
  );
END;
$$;

COMMENT ON FUNCTION public.activate_security_jour_j_code IS
  'Code Sécurité → espace scanner sans inscription. Orga coupe via scanner_enabled.';
