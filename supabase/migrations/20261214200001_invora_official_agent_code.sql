-- Code officiel INVORA pour les agents scanner : INV-SEC-XXXX-XXXX
-- Même famille que le code Parrainage (INV-PAR-XXXX-XXXX) : alphabet sans ambiguïté
-- (pas de 0/O, 1/I/L), 7 caractères aléatoires + 1 clé de contrôle, unique en base.
-- Miroir client : apps/mobile/lib/invora-official-code.ts (même alphabet, même clé).
-- Les anciens codes INV-SEC-XXXXXX restent valides (activation inchangée).

CREATE OR REPLACE FUNCTION public.invora_code_alphabet()
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
$$;

CREATE OR REPLACE FUNCTION public.invora_issue_official_code(p_family TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public, extensions
AS $$
DECLARE
  v_alpha TEXT := public.invora_code_alphabet();
  v_len INTEGER := char_length(public.invora_code_alphabet());
  v_family TEXT := upper(trim(coalesce(p_family, '')));
  v_bytes BYTEA;
  v_payload TEXT;
  v_sum INTEGER;
  v_idx INTEGER;
  v_code TEXT;
  v_guard INTEGER := 0;
BEGIN
  IF v_family !~ '^[A-Z]{3}$' THEN
    RAISE EXCEPTION 'invora_code_family_invalid';
  END IF;

  LOOP
    v_guard := v_guard + 1;
    IF v_guard > 32 THEN
      RAISE EXCEPTION 'invora_code_issue_failed';
    END IF;

    v_bytes := decode(replace(gen_random_uuid()::TEXT, '-', ''), 'hex');
    v_payload := '';
    v_sum := 0;
    FOR i IN 0..6 LOOP
      v_idx := get_byte(v_bytes, i) % v_len;
      v_payload := v_payload || substr(v_alpha, v_idx + 1, 1);
      v_sum := v_sum + (i + 1) * v_idx;
    END LOOP;
    v_payload := v_payload || substr(v_alpha, (v_sum % v_len) + 1, 1);

    v_code := 'INV-' || v_family || '-' || substr(v_payload, 1, 4) || '-' || substr(v_payload, 5, 4);

    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM public.event_scanner_codes c
      WHERE upper(regexp_replace(c.code, '[^A-Za-z0-9]', '', 'g'))
          = upper(regexp_replace(v_code, '[^A-Za-z0-9]', '', 'g'))
    );
  END LOOP;

  RETURN v_code;
END;
$$;

COMMENT ON FUNCTION public.invora_issue_official_code IS
  'Code officiel INVORA INV-<FAM>-XXXX-XXXX (alphabet sans ambiguïté + clé de contrôle), unique dans event_scanner_codes.';

-- register_security_member : identique à 20260926000001, seule la génération du code Jour J change.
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
  v_is_venue BOOLEAN := FALSE;
  v_code_prefix TEXT := 'INV-SEC-';
  v_holder_default TEXT := 'Agent sécurité';
  v_n INTEGER;
  c_amount_fcfa INTEGER;
  c_credits INTEGER;
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
  PERFORM public.ensure_event_teams(p_event_id);
  PERFORM public.ensure_event_scanner_gates(p_event_id);

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'event_not_found';
  END IF;

  v_is_venue := coalesce(v_event.is_professional_venue, FALSE);
  SELECT t.amount_fcfa, t.credits INTO c_amount_fcfa, c_credits
  FROM public.scanner_seat_tariff(v_is_venue) t;

  IF v_is_venue THEN
    v_code_prefix := 'INV-FAL-';
    v_holder_default := 'Agent FALCON';
    IF v_access_code !~ '^fal-[0-9]+$' THEN
      v_access_code := 'fal-01';
    END IF;
    v_n := substring(v_access_code from 5)::INTEGER;
    v_access_label := 'FALCON-' || lpad(v_n::TEXT, 2, '0');
    v_mission_label := v_access_label;
  ELSE
    v_mission_label := public.security_mission_label(v_access_label, v_access_code);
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
    coalesce(nullif(trim(p_display_name), ''), v_holder_default),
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
  -- Code officiel INVORA (même famille que INV-PAR) : INV-SEC-XXXX-XXXX avec clé de contrôle.
  -- Les postes établissement (INV-FAL, gelés v1) gardent l'ancien format.
  IF v_code_prefix = 'INV-SEC-' THEN
    v_jour_j_code := public.invora_issue_official_code('SEC');
  ELSE
    v_jour_j_code := v_code_prefix || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));
  END IF;

  INSERT INTO public.event_scanner_codes (
    event_id, code, label, gate_code, scan_level, allowed_gates,
    expires_at, max_sessions, created_by, team_member_id, access_type_code
  ) VALUES (
    p_event_id,
    v_jour_j_code,
    CASE WHEN v_is_venue THEN 'terrain:falcon|' ELSE 'terrain:securite|' END || v_access_code,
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
      'missionLabel', v_mission_label,
      'brand', CASE WHEN v_is_venue THEN 'FAL' ELSE 'SEC' END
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
      'filledAfter', v_filled + 1,
      'brand', CASE WHEN v_is_venue THEN 'FAL' ELSE 'SEC' END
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
GRANT EXECUTE ON FUNCTION public.register_security_member(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER) TO authenticated;
COMMENT ON FUNCTION public.register_security_member IS
  'Agent scanner payant : FALCON établissement 2000 FCFA / 1 crédit ; Sécurité événement 1000 FCFA / 1 crédit.';
