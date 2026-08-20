-- Correction enregistrement membres équipe (FK profiles, permissions, badges)

CREATE OR REPLACE FUNCTION public.safe_auth_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id FROM public.profiles p WHERE p.id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.assert_event_team_manage(p_event_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF public.is_event_administrator(p_event_id) THEN
    RETURN;
  END IF;

  IF public.has_event_role(p_event_id, ARRAY['owner', 'organizer', 'staff']) THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.event_collaborators ec
    WHERE ec.event_id = p_event_id
      AND ec.user_id = auth.uid()
      AND ec.status = 'accepted'
      AND ec.role_id IN ('equipe', 'jour_j', 'invitations')
  ) THEN
    RETURN;
  END IF;

  RAISE EXCEPTION 'Forbidden';
END;
$$;

CREATE OR REPLACE FUNCTION public.assert_event_scanner_manage(p_event_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.upsert_event_staff(
  p_event_id UUID,
  p_staff_role public.event_staff_role,
  p_display_name TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_email TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_created_by UUID := public.safe_auth_profile_id();
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);

  IF p_user_id IS NOT NULL THEN
    INSERT INTO public.event_staff (event_id, user_id, staff_role, display_name, email, created_by)
    VALUES (p_event_id, p_user_id, p_staff_role, p_display_name, p_email, v_created_by)
    ON CONFLICT (event_id, user_id) DO UPDATE SET
      staff_role = EXCLUDED.staff_role,
      display_name = COALESCE(EXCLUDED.display_name, event_staff.display_name),
      email = COALESCE(EXCLUDED.email, event_staff.email),
      is_active = TRUE
    RETURNING id INTO v_id;
  ELSE
    INSERT INTO public.event_staff (event_id, staff_role, display_name, email, created_by)
    VALUES (p_event_id, p_staff_role, p_display_name, p_email, v_created_by)
    RETURNING id INTO v_id;
  END IF;

  INSERT INTO public.staff_permissions (event_id, staff_id, permission, granted_by)
  VALUES (p_event_id, v_id, 'scanner.use', v_created_by)
  ON CONFLICT (event_id, staff_id, permission) DO NOTHING;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_team_audit(
  p_event_id UUID,
  p_member_id UUID,
  p_action TEXT,
  p_payload JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_id UUID;
BEGIN
  INSERT INTO public.team_audit_logs (event_id, member_id, action, actor_id, payload)
  VALUES (p_event_id, p_member_id, p_action, public.safe_auth_profile_id(), p_payload)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.grant_team_member_permissions(
  p_event_id UUID,
  p_staff_id UUID,
  p_mission public.team_mission
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_perm TEXT;
  v_count INTEGER := 0;
  v_granted_by UUID := public.safe_auth_profile_id();
BEGIN
  FOR v_perm IN
    SELECT unnest(default_permissions) FROM public.team_roles WHERE mission = p_mission
  LOOP
    INSERT INTO public.staff_permissions (event_id, staff_id, permission, granted_by)
    VALUES (p_event_id, p_staff_id, v_perm, v_granted_by)
    ON CONFLICT (event_id, staff_id, permission) DO NOTHING;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;

-- Dédupliquer avant contrainte unique (environnements déjà peuplés)
DELETE FROM public.team_badges a
USING public.team_badges b
WHERE a.member_id = b.member_id AND a.id < b.id;

CREATE UNIQUE INDEX IF NOT EXISTS idx_team_badges_member_unique
  ON public.team_badges (member_id);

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

  INSERT INTO public.team_badges (
    event_id, member_id, badge_reference, qr_payload, holder_name, mission_label, zone_label, photo_url, signature, expires_at
  ) VALUES (
    p_event_id, v_member_id, v_badge_ref, 'invora://badge/' || v_badge_ref,
    coalesce(nullif(trim(p_display_name), ''), 'Membre équipe'), coalesce(v_role.label, 'Équipe'),
    (SELECT string_agg(z.label, ', ') FROM public.pass_zones z WHERE z.event_id = p_event_id AND z.zone_code = ANY(v_zones)),
    NULL, v_badge_sig, NOW() + INTERVAL '30 days'
  )
  ON CONFLICT (member_id) DO UPDATE SET
    holder_name = EXCLUDED.holder_name,
    mission_label = EXCLUDED.mission_label,
    zone_label = EXCLUDED.zone_label,
    expires_at = EXCLUDED.expires_at,
    is_active = TRUE;

  PERFORM public.log_team_audit(p_event_id, v_member_id, 'invite', jsonb_build_object('mission', v_mission, 'code', v_code));

  RETURN jsonb_build_object(
    'memberId', v_member_id,
    'staffId', v_staff_id,
    'inviteId', v_invite_id,
    'inviteCode', v_code,
    'inviteToken', v_token,
    'inviteLink', v_link,
    'badgeReference', v_badge_ref,
    'mission', v_mission,
    'missionLabel', coalesce(v_role.label, 'Équipe'),
    'zoneAccess', v_zones
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.safe_auth_profile_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.assert_event_team_manage(UUID) TO authenticated;
