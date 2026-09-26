-- Équipe terrain Sécurité : siège 1000 FCFA, code Jour J, session bindée, antifraude scan

-- ---------------------------------------------------------------------------
-- 1) Sièges payés
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.security_scanner_seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  team_member_id UUID NOT NULL REFERENCES public.team_members (id) ON DELETE CASCADE,
  organizer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  access_type_code TEXT NOT NULL DEFAULT 'standard',
  access_type_label TEXT NOT NULL DEFAULT 'Standard',
  mission_label TEXT NOT NULL DEFAULT 'Sécurité',
  amount_fcfa INTEGER NOT NULL DEFAULT 1000 CHECK (amount_fcfa > 0),
  credits_charged INTEGER NOT NULL DEFAULT 1 CHECK (credits_charged > 0),
  scanner_code_id UUID REFERENCES public.event_scanner_codes (id) ON DELETE SET NULL,
  credit_tx_id UUID REFERENCES public.credit_transactions (id) ON DELETE SET NULL,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (team_member_id)
);

CREATE INDEX IF NOT EXISTS idx_security_seats_event
  ON public.security_scanner_seats (event_id, paid_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_seats_organizer
  ON public.security_scanner_seats (organizer_id, paid_at DESC);

ALTER TABLE public.security_scanner_seats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS security_scanner_seats_deny ON public.security_scanner_seats;
CREATE POLICY security_scanner_seats_deny ON public.security_scanner_seats
  FOR ALL USING (FALSE);

ALTER TABLE public.event_scanner_codes
  ADD COLUMN IF NOT EXISTS team_member_id UUID REFERENCES public.team_members (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS access_type_code TEXT;

CREATE INDEX IF NOT EXISTS idx_event_scanner_codes_member
  ON public.event_scanner_codes (team_member_id)
  WHERE team_member_id IS NOT NULL;

COMMENT ON TABLE public.security_scanner_seats IS
  'Siège scanner Sécurité : 1000 FCFA (1 crédit wallet) — sans siège payé = pas de droit scan.';

-- ---------------------------------------------------------------------------
-- 2) Crédits : compter les sièges sécurité dans « used »
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public._credit_used_for_user(p_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    (
      SELECT COUNT(*)::INTEGER
      FROM public.invitations i
      JOIN public.events e ON e.id = i.event_id
      WHERE e.organizer_id = p_user_id
        AND e.universe = 'inviter'
        AND i.credit_consumed = TRUE
    )
    +
    (
      SELECT COALESCE(SUM(s.credits_charged), 0)::INTEGER
      FROM public.security_scanner_seats s
      WHERE s.organizer_id = p_user_id
        AND s.revoked_at IS NULL
    )
  )::INTEGER;
$$;

-- ---------------------------------------------------------------------------
-- 3) Helpers scan level / gate depuis type d’accès
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.security_scan_level_for_access_type(p_code TEXT)
RETURNS public.scanner_access_level
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE lower(trim(coalesce(p_code, 'standard')))
    WHEN 'vip' THEN 'vip'::public.scanner_access_level
    WHEN 'vvip' THEN 'vip'::public.scanner_access_level
    WHEN 'backstage' THEN 'backstage'::public.scanner_access_level
    WHEN 'staff' THEN 'staff'::public.scanner_access_level
    WHEN 'press' THEN 'all_zones'::public.scanner_access_level
    ELSE 'standard'::public.scanner_access_level
  END;
$$;

CREATE OR REPLACE FUNCTION public.security_gate_for_access_type(p_code TEXT)
RETURNS public.scanner_gate_code
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE lower(trim(coalesce(p_code, 'standard')))
    WHEN 'vip' THEN 'vip'::public.scanner_gate_code
    WHEN 'vvip' THEN 'vip'::public.scanner_gate_code
    WHEN 'backstage' THEN 'backstage'::public.scanner_gate_code
    WHEN 'staff' THEN 'staff'::public.scanner_gate_code
    WHEN 'press' THEN 'press'::public.scanner_gate_code
    ELSE 'main'::public.scanner_gate_code
  END;
$$;

CREATE OR REPLACE FUNCTION public.security_mission_label(p_access_label TEXT, p_access_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v TEXT := trim(coalesce(nullif(trim(p_access_label), ''), nullif(trim(p_access_code), ''), 'Standard'));
  v_lower TEXT := lower(v);
BEGIN
  IF v_lower IN ('invité', 'invite', 'standard') THEN
    RETURN 'Sécurité';
  END IF;
  IF v_lower LIKE 'sécurité%' OR v_lower LIKE 'securite%' THEN
    RETURN v;
  END IF;
  RETURN 'Sécurité ' || v;
END;
$$;

-- ---------------------------------------------------------------------------
-- 4) register_security_member — paiement + membre + badge + code Jour J
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_security_member(
  p_event_id UUID,
  p_access_type_code TEXT DEFAULT 'standard',
  p_access_type_label TEXT DEFAULT NULL,
  p_display_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_email TEXT DEFAULT NULL,
  p_expires_hours INTEGER DEFAULT 72
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_organizer_id UUID;
  v_available INTEGER;
  v_access_code TEXT := lower(trim(coalesce(nullif(trim(p_access_type_code), ''), 'standard')));
  v_access_label TEXT := coalesce(nullif(trim(p_access_type_label), ''), initcap(v_access_code));
  v_mission_label TEXT;
  v_staff_id UUID;
  v_member_id UUID;
  v_team_id UUID;
  v_invite_code TEXT;
  v_jour_j_code TEXT;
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
  v_scan_level public.scanner_access_level;
  v_gate public.scanner_gate_code;
  v_gates public.scanner_gate_code[];
  v_expires TIMESTAMPTZ;
  v_code_id UUID;
  v_sig TEXT;
  v_share_link TEXT;
  v_seat_id UUID;
  v_tx_id UUID;
  c_amount_fcfa CONSTANT INTEGER := 1000;
  c_credits CONSTANT INTEGER := 1;
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
  PERFORM public.ensure_event_teams(p_event_id);
  PERFORM public.ensure_event_scanner_gates(p_event_id);

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  v_organizer_id := v_event.organizer_id;
  v_available := public._credit_available_for_user(v_organizer_id);
  IF v_available < c_credits THEN
    RAISE EXCEPTION 'security_seat_insufficient_credits';
  END IF;

  v_mission_label := public.security_mission_label(v_access_label, v_access_code);

  SELECT * INTO v_role FROM public.team_roles WHERE mission = 'securite';
  IF NOT FOUND THEN
    SELECT * INTO v_role FROM public.team_roles WHERE mission = 'accueil';
  END IF;

  SELECT id INTO v_team_id FROM public.event_teams
  WHERE event_id = p_event_id AND team_code = coalesce(v_role.team_code, 'securite')
  LIMIT 1;

  v_staff_id := public.upsert_event_staff(
    p_event_id,
    public.mission_to_staff_role('securite'::public.team_mission),
    nullif(trim(p_display_name), ''),
    NULL,
    nullif(trim(p_email), '')
  );

  v_phone := public.normalize_phone_e164(p_phone);
  UPDATE public.event_staff
  SET phone = coalesce(nullif(v_phone, ''), phone)
  WHERE id = v_staff_id;

  v_zones := coalesce(v_role.default_zones, ARRAY['main_entrance']::public.pass_zone_code[]);

  INSERT INTO public.team_members (
    event_id, staff_id, team_id, mission, member_status, zone_access, notes
  ) VALUES (
    p_event_id, v_staff_id, v_team_id, 'securite', 'invited', v_zones,
    'security_seat:' || v_access_code || ':' || v_mission_label
  )
  ON CONFLICT (staff_id) DO UPDATE SET
    team_id = EXCLUDED.team_id,
    mission = 'securite',
    zone_access = EXCLUDED.zone_access,
    notes = EXCLUDED.notes,
    member_status = CASE
      WHEN team_members.member_status = 'inactive' THEN 'invited'
      ELSE team_members.member_status
    END,
    updated_at = NOW()
  RETURNING id INTO v_member_id;

  -- Déjà un siège actif pour ce membre → pas de double facturation
  IF EXISTS (
    SELECT 1 FROM public.security_scanner_seats
    WHERE team_member_id = v_member_id AND revoked_at IS NULL
  ) THEN
    RAISE EXCEPTION 'security_seat_already_paid';
  END IF;

  PERFORM public.grant_team_member_permissions(p_event_id, v_staff_id, 'securite'::public.team_mission);

  v_invite_code := 'TEAM-' || upper(substring(encode(gen_random_bytes(3), 'hex') from 1 for 6));
  v_token := encode(gen_random_bytes(16), 'hex');
  v_link := 'invora://team/' || v_token;

  INSERT INTO public.staff_invitations (
    event_id, member_id, invite_code, invite_token, invite_link, phone, email, expires_at, created_by
  ) VALUES (
    p_event_id, v_member_id, v_invite_code, v_token, v_link, nullif(v_phone, ''), nullif(trim(p_email), ''),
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
    coalesce(nullif(trim(p_display_name), ''), 'Agent sécurité'),
    v_mission_label,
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

  -- Code Jour J mono-session lié au membre
  v_scan_level := public.security_scan_level_for_access_type(v_access_code);
  v_gate := public.security_gate_for_access_type(v_access_code);
  v_gates := public.gates_for_scan_level(v_scan_level);
  v_expires := NOW() + make_interval(hours => greatest(coalesce(p_expires_hours, 72), 1));
  v_jour_j_code := 'INV-SEC-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 6));

  INSERT INTO public.event_scanner_codes (
    event_id, code, label, gate_code, scan_level, allowed_gates,
    expires_at, max_sessions, created_by, team_member_id, access_type_code
  ) VALUES (
    p_event_id,
    v_jour_j_code,
    'terrain:securite|' || v_access_code,
    v_gate,
    v_scan_level,
    v_gates,
    v_expires,
    1,
    auth.uid(),
    v_member_id,
    v_access_code
  )
  RETURNING id INTO v_code_id;

  v_sig := public.compute_scanner_code_signature(v_jour_j_code, p_event_id, v_expires);
  v_share_link := 'invora://public/scanner?code=' || v_jour_j_code;

  UPDATE public.event_scanner_codes
  SET signature = v_sig, share_link = v_share_link
  WHERE id = v_code_id;

  INSERT INTO public.credit_transactions (
    user_id, tx_type, credits, balance_after, reference_type, reference_id, metadata
  ) VALUES (
    v_organizer_id,
    'consumption',
    -c_credits,
    greatest(v_available - c_credits, 0),
    'security_scanner_seat',
    v_member_id,
    jsonb_build_object(
      'amount_fcfa', c_amount_fcfa,
      'product', 'security_scanner_seat',
      'eventId', p_event_id,
      'accessTypeCode', v_access_code,
      'missionLabel', v_mission_label
    )
  )
  RETURNING id INTO v_tx_id;

  INSERT INTO public.security_scanner_seats (
    event_id, team_member_id, organizer_id, access_type_code, access_type_label,
    mission_label, amount_fcfa, credits_charged, scanner_code_id, credit_tx_id
  ) VALUES (
    p_event_id, v_member_id, v_organizer_id, v_access_code, v_access_label,
    v_mission_label, c_amount_fcfa, c_credits, v_code_id, v_tx_id
  )
  RETURNING id INTO v_seat_id;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, metadata)
  VALUES (
    p_event_id, v_code_id, 'created', auth.uid(),
    jsonb_build_object(
      'kind', 'security_seat',
      'seatId', v_seat_id,
      'memberId', v_member_id,
      'amountFcfa', c_amount_fcfa
    )
  );

  PERFORM public.log_team_audit(
    p_event_id, v_member_id, 'invite',
    jsonb_build_object('mission', 'securite', 'seatId', v_seat_id, 'jourJCode', v_jour_j_code)
  );

  RETURN jsonb_build_object(
    'memberId', v_member_id,
    'staffId', v_staff_id,
    'inviteId', v_invite_id,
    'inviteCode', v_invite_code,
    'inviteToken', v_token,
    'inviteLink', v_link,
    'badgeReference', v_badge_ref,
    'badgeQr', v_badge_qr,
    'mission', 'securite',
    'missionLabel', v_mission_label,
    'zoneAccess', v_zones,
    'seatId', v_seat_id,
    'amountFcfa', c_amount_fcfa,
    'creditsCharged', c_credits,
    'jourJCode', v_jour_j_code,
    'jourJCodeId', v_code_id,
    'jourJShareLink', v_share_link,
    'accessTypeCode', v_access_code,
    'accessTypeLabel', v_access_label,
    'expiresAt', v_expires
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- 5) Activation code Jour J (1 appareil, pending orga)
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
SET search_path = public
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
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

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

  -- 1 session active approved max pour ce membre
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

  IF v_code.session_count >= v_code.max_sessions
     AND NOT EXISTS (
       SELECT 1 FROM public.scanner_temporary_sessions sts
       WHERE sts.activation_code_id = v_code.id
         AND sts.device_id = p_device_id
         AND sts.is_active = TRUE
     )
  THEN
    -- Réactivation même appareil OK si on réinitialise la session précédente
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

  IF v_staff.user_id IS NOT NULL AND v_staff.user_id IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'security_member_bound_other_user';
  END IF;

  IF v_staff.user_id IS NULL THEN
    UPDATE public.event_staff SET user_id = v_uid WHERE id = v_staff.id;
  END IF;

  INSERT INTO public.event_roles (event_id, user_id, role)
  VALUES (v_code.event_id, v_uid, 'staff')
  ON CONFLICT DO NOTHING;

  v_gates := coalesce(v_code.allowed_gates, public.gates_for_scan_level(v_code.scan_level));
  v_label := coalesce(nullif(trim(p_device_label), ''), coalesce(nullif(trim(v_staff.display_name), ''), 'Agent sécurité'));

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
    jsonb_build_object(
      'eventId', v_event.id,
      'scanLevel', v_code.scan_level,
      'pending', TRUE,
      'teamMemberId', v_member.id,
      'securitySeat', TRUE
    )
  )
  ON CONFLICT (device_id) DO UPDATE SET
    label = EXCLUDED.label,
    last_seen_at = NOW(),
    metadata = coalesce(scan_devices.metadata, '{}'::JSONB) || EXCLUDED.metadata;

  INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, device_id, metadata)
  VALUES (
    v_code.event_id, v_code.id, 'pending', v_uid, p_device_id,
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
    'roleLabel', v_code.label,
    'allowedGates', to_jsonb(v_gates),
    'expiresAt', v_expires,
    'approvalStatus', 'pending',
    'teamMemberId', v_member.id,
    'missionLabel', coalesce(v_seat.mission_label, 'Sécurité'),
    'accessTypeCode', v_code.access_type_code,
    'shareCode', v_code.code
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- 6) Révoquer siège / code / sessions
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.revoke_security_member_scanner(p_team_member_id UUID)
RETURNS BOOLEAN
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
  ORDER BY paid_at DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  PERFORM public.assert_event_scanner_manage(v_seat.event_id);

  UPDATE public.security_scanner_seats
  SET revoked_at = NOW()
  WHERE id = v_seat.id AND revoked_at IS NULL;

  v_code_id := v_seat.scanner_code_id;

  IF v_code_id IS NOT NULL THEN
    UPDATE public.event_scanner_codes
    SET is_active = FALSE, revoked_at = NOW()
    WHERE id = v_code_id;

    UPDATE public.scanner_temporary_sessions
    SET is_active = FALSE, ended_at = NOW(), approval_status = 'rejected', rejected_at = NOW()
    WHERE activation_code_id = v_code_id AND is_active = TRUE;

    INSERT INTO public.scanner_share_logs (event_id, code_id, action, actor_id, metadata)
    VALUES (
      v_seat.event_id, v_code_id, 'revoked', auth.uid(),
      jsonb_build_object('teamMemberId', p_team_member_id, 'seatId', v_seat.id)
    );
  END IF;

  RETURN TRUE;
END;
$$;

-- ---------------------------------------------------------------------------
-- 7) Garde-fou : app ≠ scanner (orga OK ; agents = session approved + siège)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.assert_can_scan_event(
  p_event_id UUID,
  p_device_id TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = p_event_id
      AND (
        e.organizer_id = auth.uid()
        OR public.has_event_role(e.id, ARRAY['owner', 'organizer'])
      )
  ) THEN
    RETURN;
  END IF;

  IF p_device_id IS NULL OR trim(p_device_id) = '' THEN
    RAISE EXCEPTION 'scanner_access_denied';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.scanner_temporary_sessions sts
    JOIN public.event_scanner_codes c ON c.id = sts.activation_code_id
    JOIN public.security_scanner_seats seat
      ON seat.scanner_code_id = c.id AND seat.revoked_at IS NULL
    WHERE sts.event_id = p_event_id
      AND sts.device_id = p_device_id
      AND sts.is_active = TRUE
      AND sts.expires_at > NOW()
      AND sts.approval_status = 'approved'::public.scanner_session_approval_status
  ) THEN
    RAISE EXCEPTION 'scanner_access_denied';
  END IF;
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
  PERFORM public.assert_can_scan_event(p_event_id, p_device_id);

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

-- Anon : exiger siège payé si code sécurité ; enrichir metadata audit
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

  IF v_code.team_member_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.security_scanner_seats s
    WHERE s.scanner_code_id = v_code.id AND s.revoked_at IS NULL
  ) THEN
    RAISE EXCEPTION 'security_seat_required';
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

-- ---------------------------------------------------------------------------
-- 8) Historique audit enrichi
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_scanner_history(
  p_event_id UUID,
  p_limit INTEGER DEFAULT 100
)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(jsonb_agg(row_to_json(h) ORDER BY h.at DESC), '[]'::JSONB)
  FROM (
    SELECT
      s.id,
      s.scanned_at AS at,
      s.gate_code AS "gateCode",
      COALESCE(
        nullif(trim(s.metadata->>'deviceLabel'), ''),
        pr.full_name,
        'Agent'
      ) AS "agentName",
      CASE WHEN s.result = 'valid' THEN 'validated' ELSE 'denied' END AS status,
      s.denial_reason AS "denialReason",
      trim(COALESCE(s.guest_first_name, '') || ' ' || COALESCE(s.guest_last_name, '')) AS "guestName",
      COALESCE(s.access_type_label, '—') AS "accessTypeLabel",
      s.pass_reference AS "passReference",
      s.metadata->>'display_status' AS "displayStatus",
      s.metadata->>'deviceLabel' AS "deviceLabel",
      s.metadata->>'temp_session' AS "sessionId",
      s.metadata->>'teamMemberId' AS "teamMemberId",
      s.metadata->>'roleLabel' AS "roleLabel",
      s.device_id AS "deviceId"
    FROM public.scans s
    LEFT JOIN public.profiles pr ON pr.id = s.scanner_id
    WHERE s.event_id = p_event_id
      AND public.has_event_role(p_event_id, ARRAY['scanner', 'staff', 'organizer', 'owner'])
    ORDER BY s.scanned_at DESC
    LIMIT p_limit
  ) h;
$$;

GRANT EXECUTE ON FUNCTION public.register_security_member(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.activate_security_jour_j_code(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_security_member_scanner(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assert_can_scan_event(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan(UUID, TEXT, public.scanner_gate_code, TEXT, INET) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_access_scan_anon(TEXT, TEXT, TEXT, public.scanner_gate_code) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_scanner_history(UUID, INTEGER) TO authenticated;

COMMENT ON FUNCTION public.register_security_member IS
  'Ajoute un agent Sécurité : débite 1000 FCFA (1 crédit), badge identité + code Jour J mono-appareil.';
COMMENT ON FUNCTION public.activate_security_jour_j_code IS
  'Active un code Jour J Sécurité → session pending (1 appareil, siège payé requis).';
COMMENT ON FUNCTION public.assert_can_scan_event IS
  'Antifraude : orga OK ; sinon session approved + siège Sécurité payé sur cet appareil.';
