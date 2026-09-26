-- Quotas d’agents scanner Sécurité par poste (type d’accès)
-- Ex. VIP · 5, Accueil/standard · 2. Facturation 1000 FCFA toujours à l’ajout.

CREATE TABLE IF NOT EXISTS public.security_post_quotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  access_type_code TEXT NOT NULL,
  access_type_label TEXT NOT NULL DEFAULT '',
  quota INTEGER NOT NULL DEFAULT 0 CHECK (quota >= 0 AND quota <= 500),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, access_type_code)
);

CREATE INDEX IF NOT EXISTS idx_security_post_quotas_event
  ON public.security_post_quotas (event_id);

ALTER TABLE public.security_post_quotas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS security_post_quotas_deny ON public.security_post_quotas;
CREATE POLICY security_post_quotas_deny ON public.security_post_quotas
  FOR ALL USING (FALSE);

COMMENT ON TABLE public.security_post_quotas IS
  'Effectif max d’agents scanner Sécurité par poste (1 poste = 1 type d’accès).';

CREATE OR REPLACE FUNCTION public._security_seats_filled(
  p_event_id UUID,
  p_access_type_code TEXT
)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::INTEGER
  FROM public.security_scanner_seats s
  WHERE s.event_id = p_event_id
    AND lower(s.access_type_code) = lower(trim(p_access_type_code))
    AND s.revoked_at IS NULL;
$$;

CREATE OR REPLACE FUNCTION public.set_security_post_quota(
  p_event_id UUID,
  p_access_type_code TEXT,
  p_quota INTEGER,
  p_access_type_label TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT := lower(trim(coalesce(nullif(trim(p_access_type_code), ''), 'standard')));
  v_label TEXT := coalesce(nullif(trim(p_access_type_label), ''), initcap(v_code));
  v_quota INTEGER := greatest(0, least(coalesce(p_quota, 0), 500));
  v_filled INTEGER;
  v_row public.security_post_quotas%ROWTYPE;
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);

  v_filled := public._security_seats_filled(p_event_id, v_code);
  IF v_quota < v_filled THEN
    RAISE EXCEPTION 'security_quota_below_filled';
  END IF;

  INSERT INTO public.security_post_quotas (
    event_id, access_type_code, access_type_label, quota, updated_at
  ) VALUES (
    p_event_id, v_code, v_label, v_quota, NOW()
  )
  ON CONFLICT (event_id, access_type_code) DO UPDATE SET
    quota = EXCLUDED.quota,
    access_type_label = CASE
      WHEN nullif(trim(EXCLUDED.access_type_label), '') IS NOT NULL
        THEN EXCLUDED.access_type_label
      ELSE security_post_quotas.access_type_label
    END,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'eventId', v_row.event_id,
    'accessTypeCode', v_row.access_type_code,
    'accessTypeLabel', v_row.access_type_label,
    'quota', v_row.quota,
    'filled', v_filled,
    'remaining', greatest(v_row.quota - v_filled, 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.list_security_post_quotas(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF NOT public.has_event_role(p_event_id, ARRAY['owner', 'organizer', 'staff'])
     AND NOT EXISTS (
       SELECT 1 FROM public.events e WHERE e.id = p_event_id AND e.organizer_id = auth.uid()
     )
  THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  RETURN COALESCE(
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'accessTypeCode', q.access_type_code,
          'accessTypeLabel', q.access_type_label,
          'quota', q.quota,
          'filled', public._security_seats_filled(p_event_id, q.access_type_code),
          'remaining', greatest(
            q.quota - public._security_seats_filled(p_event_id, q.access_type_code),
            0
          )
        )
        ORDER BY q.access_type_label, q.access_type_code
      )
      FROM public.security_post_quotas q
      WHERE q.event_id = p_event_id
    ),
    '[]'::JSONB
  );
END;
$$;

-- Garde-fou quota dans register_security_member (corps = version précédente + check)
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
SET search_path = public, extensions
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
  v_quota INTEGER := 0;
  v_filled INTEGER := 0;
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

  SELECT coalesce(q.quota, 0) INTO v_quota
  FROM public.security_post_quotas q
  WHERE q.event_id = p_event_id AND q.access_type_code = v_access_code
  LIMIT 1;

  IF NOT FOUND THEN
    v_quota := 0;
  END IF;

  v_filled := public._security_seats_filled(p_event_id, v_access_code);
  IF v_quota <= 0 THEN
    RAISE EXCEPTION 'security_quota_not_set';
  END IF;
  IF v_filled >= v_quota THEN
    RAISE EXCEPTION 'security_quota_full';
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

  IF EXISTS (
    SELECT 1 FROM public.security_scanner_seats
    WHERE team_member_id = v_member_id AND revoked_at IS NULL
  ) THEN
    RAISE EXCEPTION 'security_seat_already_paid';
  END IF;

  PERFORM public.grant_team_member_permissions(p_event_id, v_staff_id, 'securite'::public.team_mission);

  v_invite_code := 'TEAM-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));
  v_token := replace(gen_random_uuid()::text, '-', '');
  v_link := 'invora://team/' || v_token;

  INSERT INTO public.staff_invitations (
    event_id, member_id, invite_code, invite_token, invite_link, phone, email, expires_at, created_by
  ) VALUES (
    p_event_id, v_member_id, v_invite_code, v_token, v_link, nullif(v_phone, ''), nullif(trim(p_email), ''),
    NOW() + INTERVAL '7 days', v_created_by
  )
  RETURNING id INTO v_invite_id;

  v_badge_ref := 'BADGE-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 8));
  v_badge_sig := encode(extensions.digest(v_member_id::TEXT || ':' || v_badge_ref, 'sha256'), 'hex');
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

  v_scan_level := public.security_scan_level_for_access_type(v_access_code);
  v_gate := public.security_gate_for_access_type(v_access_code);
  v_gates := public.gates_for_scan_level(v_scan_level);
  v_expires := NOW() + make_interval(hours => greatest(coalesce(p_expires_hours, 72), 1));
  v_jour_j_code := 'INV-SEC-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));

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
      'amountFcfa', c_amount_fcfa,
      'quota', v_quota,
      'filledAfter', v_filled + 1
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
    'expiresAt', v_expires,
    'quota', v_quota,
    'filled', v_filled + 1,
    'remaining', greatest(v_quota - v_filled - 1, 0)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_security_post_quota(UUID, TEXT, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_security_post_quotas(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.register_security_member(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER) TO authenticated;
