-- Équipe terrain : identité INVORA scannable au Jour J
-- Badge (invora://badge/…) ou profil (invora://profile/…) → reconnu comme membre + poste.

CREATE OR REPLACE FUNCTION public.normalize_team_scan_reference(p_pass_reference TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := trim(coalesce(p_pass_reference, ''));
BEGIN
  IF v = '' THEN
    RETURN '';
  END IF;

  v := regexp_replace(v, '^invora://', '', 'i');
  v := regexp_replace(v, '^https?://[^/]+/', '', 'i');
  v := trim(both '/' from v);

  IF v ~* '^badge/' THEN
    RETURN upper(trim(substring(v from 7)));
  END IF;

  IF v ~* '^profile/' THEN
    RETURN 'profile:' || lower(trim(substring(v from 9)));
  END IF;

  IF v ~* '^BADGE-' THEN
    RETURN upper(v);
  END IF;

  RETURN '';
END;
$$;

CREATE OR REPLACE FUNCTION public.is_team_scan_reference(p_pass_reference TEXT)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT public.normalize_team_scan_reference(p_pass_reference) <> ''
$$;

CREATE OR REPLACE FUNCTION public.validate_team_member_scan(
  p_event_id UUID,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ref TEXT := public.normalize_team_scan_reference(p_pass_reference);
  v_profile_key TEXT;
  v_badge public.team_badges%ROWTYPE;
  v_member public.team_members%ROWTYPE;
  v_staff public.event_staff%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_role public.team_roles%ROWTYPE;
  v_gate_label TEXT;
  v_scan_id TEXT := 'TS-' || upper(substring(encode(gen_random_bytes(6), 'hex') from 1 for 10));
  v_audit_id UUID;
  v_ok BOOLEAN := FALSE;
  v_display TEXT := 'UNKNOWN';
  v_result TEXT := 'invalid';
  v_status TEXT := 'denied';
  v_denial TEXT := 'invalid_qr';
  v_msg TEXT := 'Membre équipe introuvable pour cet événement';
  v_holder TEXT := '';
  v_mission_label TEXT := 'Équipe';
  v_pass_type TEXT := 'STAFF';
  v_first TEXT := '';
  v_last TEXT := '';
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'scanId', v_scan_id,
      'result', 'invalid',
      'status', 'denied',
      'displayStatus', 'UNKNOWN',
      'denialReason', 'invalid_qr',
      'denialMessage', 'Événement introuvable',
      'accessTypeLabel', '—',
      'passKind', 'team',
      'eventTitle', '',
      'gateCode', p_gate_code
    );
  END IF;

  SELECT label INTO v_gate_label
  FROM public.scanner_gates
  WHERE event_id = p_event_id AND code = p_gate_code
  LIMIT 1;

  IF v_ref ~* '^BADGE-' THEN
    SELECT * INTO v_badge
    FROM public.team_badges
    WHERE event_id = p_event_id
      AND badge_reference = v_ref
      AND is_active = TRUE
      AND (expires_at IS NULL OR expires_at > NOW())
    LIMIT 1;

    IF FOUND THEN
      SELECT * INTO v_member FROM public.team_members WHERE id = v_badge.member_id;
      SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
    END IF;
  ELSIF v_ref LIKE 'profile:%' THEN
    v_profile_key := substring(v_ref from 9);
    SELECT es.* INTO v_staff
    FROM public.event_staff es
    JOIN public.profiles p ON p.id = es.user_id
    WHERE es.event_id = p_event_id
      AND es.is_active = TRUE
      AND (
        lower(coalesce(p.slug, '')) = v_profile_key
        OR lower(coalesce(p.invora_id, '')) = v_profile_key
      )
    LIMIT 1;

    IF FOUND THEN
      SELECT * INTO v_member
      FROM public.team_members
      WHERE staff_id = v_staff.id AND event_id = p_event_id
      LIMIT 1;

      SELECT * INTO v_badge
      FROM public.team_badges
      WHERE member_id = v_member.id AND is_active = TRUE
      ORDER BY issued_at DESC
      LIMIT 1;
    END IF;
  END IF;

  IF v_member.id IS NULL THEN
    INSERT INTO public.scanner_audit_log (
      event_id, scanner_id, scan_id, pass_reference,
      validation_status, denial_reason, gate_code, device_id, metadata
    ) VALUES (
      p_event_id, auth.uid(), v_scan_id, trim(p_pass_reference),
      'denied', 'invalid_qr', p_gate_code, p_device_id,
      jsonb_build_object('kind', 'team', 'display_status', 'UNKNOWN')
    )
    RETURNING id INTO v_audit_id;

    RETURN jsonb_build_object(
      'scanId', v_scan_id,
      'auditId', v_audit_id,
      'result', 'invalid',
      'status', 'denied',
      'displayStatus', 'UNKNOWN',
      'denialReason', 'invalid_qr',
      'denialMessage', v_msg,
      'holderName', '',
      'firstName', '',
      'lastName', '',
      'accessTypeLabel', '—',
      'passType', NULL,
      'passTypeLabel', NULL,
      'eventTitle', v_event.title,
      'gateCode', p_gate_code,
      'gateLabel', coalesce(v_gate_label, p_gate_code::TEXT),
      'passKind', 'team',
      'reference', null
    );
  END IF;

  SELECT * INTO v_role FROM public.team_roles WHERE mission = v_member.mission;
  v_holder := coalesce(
    nullif(trim(v_badge.holder_name), ''),
    nullif(trim(v_staff.display_name), ''),
    'Membre équipe'
  );
  v_mission_label := coalesce(
    nullif(trim(v_badge.mission_label), ''),
    nullif(trim(v_role.label), ''),
    initcap(v_member.mission::TEXT)
  );
  v_pass_type := CASE v_member.mission
    WHEN 'media' THEN 'MEDIA'
    WHEN 'partenaire' THEN 'PARTENAIRE'
    WHEN 'backstage' THEN 'BACKSTAGE'
    WHEN 'coordination' THEN 'ORGANISATEUR'
    ELSE 'STAFF'
  END;
  v_first := split_part(v_holder, ' ', 1);
  v_last := nullif(trim(substring(v_holder from length(v_first) + 2)), '');

  IF v_member.member_status IN ('inactive', 'departed') OR coalesce(v_staff.is_active, FALSE) = FALSE THEN
    v_ok := FALSE;
    v_display := 'BLOCKED';
    v_denial := 'cancelled';
    v_msg := 'Membre désactivé';
  ELSIF v_member.member_status IN ('active', 'on_break', 'invited', 'offline') THEN
    v_ok := TRUE;
    v_display := 'VALID';
    v_result := 'valid';
    v_status := 'validated';
    v_denial := NULL;
    v_msg := NULL;

    -- Arrivée / retard : le scan active le poste
    IF v_member.member_status = 'invited' OR v_member.member_status = 'offline' THEN
      UPDATE public.team_members
      SET member_status = 'active',
          activated_at = coalesce(activated_at, NOW()),
          last_seen_at = NOW(),
          updated_at = NOW()
      WHERE id = v_member.id;
    ELSE
      UPDATE public.team_members
      SET last_seen_at = NOW(), updated_at = NOW()
      WHERE id = v_member.id;
    END IF;

    BEGIN
      PERFORM public.record_team_attendance(v_member.id, 'arrived', NULL, p_device_id, 'scan_jour_j');
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  ELSE
    v_ok := FALSE;
    v_display := 'UNKNOWN';
    v_denial := 'invalid_qr';
    v_msg := 'Statut membre non scannable';
  END IF;

  INSERT INTO public.scanner_audit_log (
    event_id, scanner_id, scan_id, pass_reference,
    validation_status, denial_reason, gate_code, device_id, metadata
  ) VALUES (
    p_event_id, auth.uid(), v_scan_id, trim(p_pass_reference),
    v_status,
    CASE WHEN v_denial IS NULL THEN NULL ELSE v_denial::public.scanner_denial_reason END,
    p_gate_code, p_device_id,
    jsonb_build_object(
      'kind', 'team',
      'display_status', v_display,
      'memberId', v_member.id,
      'mission', v_member.mission,
      'missionLabel', v_mission_label
    )
  )
  RETURNING id INTO v_audit_id;

  RETURN jsonb_build_object(
    'scanId', v_scan_id,
    'auditId', v_audit_id,
    'result', v_result,
    'status', v_status,
    'displayStatus', v_display,
    'denialReason', v_denial,
    'denialMessage', v_msg,
    'holderName', v_holder,
    'firstName', v_first,
    'lastName', coalesce(v_last, ''),
    'passType', v_pass_type,
    'passTypeLabel', 'Équipe · ' || v_mission_label,
    'accessTypeLabel', 'Équipe · ' || v_mission_label,
    'zoneAccess', coalesce(
      (
        SELECT jsonb_agg(jsonb_build_object('code', z, 'label', z))
        FROM unnest(coalesce(v_member.zone_access, ARRAY[]::public.pass_zone_code[])) AS z
      ),
      '[]'::JSONB
    ),
    'eventTitle', v_event.title,
    'gateCode', p_gate_code,
    'gateLabel', coalesce(v_gate_label, p_gate_code::TEXT),
    'passKind', 'team',
    'reference', coalesce(v_badge.badge_reference, v_ref),
    'mission', v_member.mission,
    'missionLabel', v_mission_label,
    'memberStatus', CASE WHEN v_ok THEN 'active' ELSE v_member.member_status END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_access_scan(
  p_event_id UUID,
  p_pass_reference TEXT,
  p_gate_code public.scanner_gate_code DEFAULT 'main',
  p_device_id TEXT DEFAULT NULL,
  p_ip_address INET DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.is_team_scan_reference(p_pass_reference) THEN
    RETURN public.validate_team_member_scan(p_event_id, p_pass_reference, p_gate_code, p_device_id);
  END IF;
  IF public.is_ticket_party_reference(p_pass_reference) THEN
    RETURN public.consume_ticket_party_arm(
      p_event_id, p_pass_reference, p_gate_code, p_device_id, auth.uid(), NULL
    );
  END IF;
  RETURN public.validate_pass(p_event_id, p_pass_reference, p_gate_code, p_device_id, auth.uid(), NULL);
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
  v_gate public.scanner_gate_code;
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

  UPDATE public.scanner_temporary_sessions SET last_scan_at = NOW() WHERE id = v_sess.id;
  UPDATE public.scan_devices SET last_seen_at = NOW() WHERE device_id = p_device_id;

  IF public.is_team_scan_reference(p_pass_reference) THEN
    RETURN public.validate_team_member_scan(v_sess.event_id, p_pass_reference, v_gate, p_device_id);
  END IF;

  IF public.is_ticket_party_reference(p_pass_reference) THEN
    RETURN public.consume_ticket_party_arm(
      v_sess.event_id, p_pass_reference, v_gate, p_device_id, NULL, p_session_token
    );
  END IF;

  RETURN public.validate_pass(
    v_sess.event_id,
    p_pass_reference,
    v_gate,
    p_device_id,
    NULL,
    p_session_token
  );
END;
$$;

-- Activation invitation : lier le compte + identité INVORA (QR profil)
CREATE OR REPLACE FUNCTION public.activate_team_invite(
  p_invite_token TEXT,
  p_device_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.staff_invitations%ROWTYPE;
  v_member public.team_members%ROWTYPE;
  v_staff public.event_staff%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_role public.team_roles%ROWTYPE;
  v_badge public.team_badges%ROWTYPE;
  v_identity JSONB;
BEGIN
  SELECT * INTO v_inv FROM public.staff_invitations
  WHERE invite_token = trim(p_invite_token) AND expires_at > NOW() AND accepted_at IS NULL
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'invite_invalid'; END IF;

  SELECT * INTO v_member FROM public.team_members WHERE id = v_inv.member_id;
  SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
  SELECT * INTO v_event FROM public.events WHERE id = v_inv.event_id;
  SELECT * INTO v_role FROM public.team_roles WHERE mission = v_member.mission;
  SELECT * INTO v_badge FROM public.team_badges
  WHERE member_id = v_member.id AND is_active = TRUE
  ORDER BY issued_at DESC LIMIT 1;

  UPDATE public.team_members
  SET member_status = 'active', activated_at = NOW(), last_seen_at = NOW(), updated_at = NOW()
  WHERE id = v_member.id;

  UPDATE public.staff_invitations
  SET accepted_at = NOW(), accepted_by = auth.uid()
  WHERE id = v_inv.id;

  IF auth.uid() IS NOT NULL THEN
    IF v_staff.user_id IS NULL THEN
      UPDATE public.event_staff SET user_id = auth.uid() WHERE id = v_staff.id;
    END IF;
    INSERT INTO public.event_roles (event_id, user_id, role)
    VALUES (v_inv.event_id, auth.uid(), 'staff')
    ON CONFLICT DO NOTHING;
    BEGIN
      v_identity := public.ensure_invora_id(auth.uid());
    EXCEPTION WHEN OTHERS THEN
      v_identity := NULL;
    END;
  END IF;

  PERFORM public.log_team_audit(v_inv.event_id, v_member.id, 'activate', jsonb_build_object('deviceId', p_device_id));

  RETURN jsonb_build_object(
    'eventId', v_inv.event_id,
    'eventTitle', v_event.title,
    'memberId', v_member.id,
    'mission', v_member.mission,
    'missionLabel', v_role.label,
    'displayName', v_staff.display_name,
    'zoneAccess', v_member.zone_access,
    'memberStatus', 'active',
    'badgeReference', v_badge.badge_reference,
    'badgeQr', coalesce(v_badge.qr_payload, CASE WHEN v_badge.badge_reference IS NOT NULL THEN 'invora://badge/' || v_badge.badge_reference ELSE NULL END),
    'identity', v_identity
  );
END;
$$;

-- invite : exposer le QR badge (identité terrain scannable)
CREATE OR REPLACE FUNCTION public.invite_team_member(
  p_event_id UUID,
  p_mission public.team_mission DEFAULT 'accueil',
  p_display_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_supervisor_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_staff_id UUID;
  v_member_id UUID;
  v_team_id UUID;
  v_code TEXT;
  v_token TEXT;
  v_link TEXT;
  v_invite_id UUID;
  v_zones public.pass_zone_code[];
  v_role public.team_roles%ROWTYPE;
  v_badge_ref TEXT;
  v_badge_sig TEXT;
  v_badge_qr TEXT;
  v_created_by UUID := public.safe_auth_profile_id();
  v_phone TEXT;
  v_mission public.team_mission := coalesce(p_mission, 'accueil');
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
  PERFORM public.ensure_event_teams(p_event_id);

  SELECT * INTO v_role FROM public.team_roles WHERE mission = v_mission;
  IF NOT FOUND THEN
    SELECT * INTO v_role FROM public.team_roles WHERE mission = 'accueil';
  END IF;

  SELECT id INTO v_team_id FROM public.event_teams
  WHERE event_id = p_event_id AND team_code = coalesce(v_role.team_code, 'accueil')
  LIMIT 1;

  v_staff_id := public.upsert_event_staff(
    p_event_id,
    public.mission_to_staff_role(v_mission),
    nullif(trim(p_display_name), ''),
    p_user_id,
    nullif(trim(p_email), '')
  );

  v_phone := public.normalize_phone_e164(p_phone);
  UPDATE public.event_staff
  SET phone = coalesce(nullif(v_phone, ''), phone)
  WHERE id = v_staff_id;

  v_zones := coalesce(v_role.default_zones, ARRAY['main_entrance']::public.pass_zone_code[]);

  INSERT INTO public.team_members (
    event_id, staff_id, team_id, mission, supervisor_id, member_status, zone_access
  ) VALUES (
    p_event_id, v_staff_id, v_team_id, v_mission, p_supervisor_id, 'invited', v_zones
  )
  ON CONFLICT (staff_id) DO UPDATE SET
    team_id = EXCLUDED.team_id,
    mission = EXCLUDED.mission,
    supervisor_id = coalesce(EXCLUDED.supervisor_id, team_members.supervisor_id),
    zone_access = EXCLUDED.zone_access,
    member_status = CASE WHEN team_members.member_status = 'inactive' THEN 'invited' ELSE team_members.member_status END,
    updated_at = NOW()
  RETURNING id INTO v_member_id;

  PERFORM public.grant_team_member_permissions(p_event_id, v_staff_id, v_mission);

  v_code := 'TEAM-' || upper(substring(encode(gen_random_bytes(3), 'hex') from 1 for 6));
  v_token := encode(gen_random_bytes(16), 'hex');
  v_link := 'invora://team/' || v_token;

  INSERT INTO public.staff_invitations (
    event_id, member_id, invite_code, invite_token, invite_link, phone, email, expires_at, created_by
  ) VALUES (
    p_event_id, v_member_id, v_code, v_token, v_link, nullif(v_phone, ''), nullif(trim(p_email), ''),
    NOW() + INTERVAL '7 days', v_created_by
  )
  RETURNING id INTO v_invite_id;

  v_badge_ref := 'BADGE-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 8));
  v_badge_sig := encode(digest(v_member_id::TEXT || ':' || v_badge_ref, 'sha256'), 'hex');
  v_badge_qr := 'invora://badge/' || v_badge_ref;

  INSERT INTO public.team_badges (
    event_id, member_id, badge_reference, qr_payload, holder_name, mission_label, zone_label, photo_url, signature, expires_at
  ) VALUES (
    p_event_id, v_member_id, v_badge_ref, v_badge_qr,
    coalesce(nullif(trim(p_display_name), ''), 'Membre équipe'), coalesce(v_role.label, 'Équipe'),
    (SELECT string_agg(z.label, ', ') FROM public.pass_zones z WHERE z.event_id = p_event_id AND z.zone_code = ANY(v_zones)),
    NULL, v_badge_sig, NOW() + INTERVAL '30 days'
  )
  ON CONFLICT (member_id) DO UPDATE SET
    holder_name = EXCLUDED.holder_name,
    mission_label = EXCLUDED.mission_label,
    zone_label = EXCLUDED.zone_label,
    qr_payload = EXCLUDED.qr_payload,
    badge_reference = EXCLUDED.badge_reference,
    signature = EXCLUDED.signature,
    expires_at = EXCLUDED.expires_at,
    is_active = TRUE
  RETURNING badge_reference, qr_payload INTO v_badge_ref, v_badge_qr;

  PERFORM public.log_team_audit(p_event_id, v_member_id, 'invite', jsonb_build_object('mission', v_mission, 'code', v_code));

  RETURN jsonb_build_object(
    'memberId', v_member_id,
    'staffId', v_staff_id,
    'inviteId', v_invite_id,
    'inviteCode', v_code,
    'inviteToken', v_token,
    'inviteLink', v_link,
    'badgeReference', v_badge_ref,
    'badgeQr', v_badge_qr,
    'mission', v_mission,
    'missionLabel', coalesce(v_role.label, 'Équipe'),
    'zoneAccess', v_zones
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.normalize_team_scan_reference(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_team_scan_reference(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.validate_team_member_scan(UUID, TEXT, public.scanner_gate_code, TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.validate_access_scan(UUID, TEXT, public.scanner_gate_code, TEXT, INET) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.activate_team_invite(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.invite_team_member(UUID, public.team_mission, TEXT, TEXT, TEXT, UUID, UUID) TO authenticated;

COMMENT ON FUNCTION public.validate_team_member_scan IS
  'Scan Jour J identité équipe : badge INVORA ou profil → membre + poste.';
