-- PHASE 31 — Event Team Management

CREATE TYPE public.team_mission AS ENUM (
  'accueil',
  'scanner',
  'securite',
  'vip',
  'backstage',
  'media',
  'partenaire',
  'logistique',
  'coordination',
  'custom'
);

CREATE TYPE public.team_member_status AS ENUM (
  'invited',
  'active',
  'on_break',
  'offline',
  'departed',
  'inactive'
);

CREATE TYPE public.team_attendance_action AS ENUM (
  'arrived',
  'break_start',
  'break_end',
  'departed'
);

CREATE TYPE public.team_announcement_priority AS ENUM (
  'normal',
  'urgent',
  'info'
);

-- Organigramme par événement
CREATE TABLE IF NOT EXISTS public.event_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  team_code TEXT NOT NULL,
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  parent_team_id UUID REFERENCES public.event_teams (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, team_code)
);

CREATE INDEX IF NOT EXISTS idx_event_teams_event ON public.event_teams (event_id);

-- Catalogue rôles / missions (permissions & zones par défaut)
CREATE TABLE IF NOT EXISTS public.team_roles (
  mission public.team_mission PRIMARY KEY,
  label TEXT NOT NULL,
  team_code TEXT NOT NULL,
  default_permissions TEXT[] NOT NULL DEFAULT '{}',
  default_zones public.pass_zone_code[] NOT NULL DEFAULT ARRAY['main_entrance']::public.pass_zone_code[],
  icon TEXT,
  color TEXT
);

INSERT INTO public.team_roles (mission, label, team_code, default_permissions, default_zones, icon, color) VALUES
  ('coordination', 'Direction / Coordination', 'direction', ARRAY['team.manage', 'announcements.send'], ARRAY['main_entrance','organizers','backstage']::public.pass_zone_code[], 'compass', '#a78bfa'),
  ('accueil', 'Accueil', 'accueil', ARRAY['zone.main'], ARRAY['main_entrance']::public.pass_zone_code[], 'hand-left', '#60a5fa'),
  ('scanner', 'Scanner', 'scanner', ARRAY['scanner.use'], ARRAY['main_entrance']::public.pass_zone_code[], 'scan', '#34d399'),
  ('securite', 'Sécurité', 'securite', ARRAY['zone.main', 'zone.private'], ARRAY['main_entrance','private_area']::public.pass_zone_code[], 'shield', '#f87171'),
  ('vip', 'VIP', 'vip', ARRAY['zone.vip', 'zone.backstage'], ARRAY['main_entrance','vip','backstage']::public.pass_zone_code[], 'star', '#fbbf24'),
  ('backstage', 'Backstage', 'backstage', ARRAY['zone.backstage'], ARRAY['main_entrance','backstage']::public.pass_zone_code[], 'key', '#fb923c'),
  ('media', 'Média', 'media', ARRAY['zone.media'], ARRAY['main_entrance','media']::public.pass_zone_code[], 'camera', '#f472b6'),
  ('partenaire', 'Partenaire', 'partenaires', ARRAY['zone.partners'], ARRAY['main_entrance','partners']::public.pass_zone_code[], 'people', '#38bdf8'),
  ('logistique', 'Technique / Logistique', 'technique', ARRAY['zone.private'], ARRAY['main_entrance','private_area']::public.pass_zone_code[], 'construct', '#94a3b8'),
  ('custom', 'Mission personnalisée', 'direction', ARRAY['zone.main'], ARRAY['main_entrance']::public.pass_zone_code[], 'person', '#cbd5e1')
ON CONFLICT (mission) DO NOTHING;

-- Membre équipe (extension 1:1 de event_staff)
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  staff_id UUID NOT NULL UNIQUE REFERENCES public.event_staff (id) ON DELETE CASCADE,
  team_id UUID REFERENCES public.event_teams (id) ON DELETE SET NULL,
  mission public.team_mission NOT NULL DEFAULT 'accueil',
  supervisor_id UUID REFERENCES public.team_members (id) ON DELETE SET NULL,
  member_status public.team_member_status NOT NULL DEFAULT 'invited',
  zone_access public.pass_zone_code[] NOT NULL DEFAULT ARRAY['main_entrance']::public.pass_zone_code[],
  photo_url TEXT,
  notes TEXT,
  activated_at TIMESTAMPTZ,
  last_seen_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_members_event ON public.team_members (event_id);
CREATE INDEX IF NOT EXISTS idx_team_members_team ON public.team_members (team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_status ON public.team_members (event_id, member_status);

-- Permissions catalogue mission (référence)
CREATE TABLE IF NOT EXISTS public.team_permissions (
  permission TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general'
);

INSERT INTO public.team_permissions (permission, label, category) VALUES
  ('scanner.use', 'Utiliser le scanner', 'tools'),
  ('zone.main', 'Entrée principale', 'zones'),
  ('zone.vip', 'Zone VIP', 'zones'),
  ('zone.backstage', 'Backstage', 'zones'),
  ('zone.media', 'Espace média', 'zones'),
  ('zone.partners', 'Zone partenaires', 'zones'),
  ('zone.private', 'Zone privée', 'zones'),
  ('team.manage', 'Gérer l''équipe', 'admin'),
  ('announcements.send', 'Envoyer des annonces', 'comms')
ON CONFLICT (permission) DO NOTHING;

-- Planning
CREATE TABLE IF NOT EXISTS public.team_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.team_members (id) ON DELETE CASCADE,
  post_label TEXT NOT NULL,
  zone_code public.pass_zone_code,
  supervisor_id UUID REFERENCES public.team_members (id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_shifts_event ON public.team_shifts (event_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_team_shifts_member ON public.team_shifts (member_id, starts_at);

-- Pointage
CREATE TABLE IF NOT EXISTS public.team_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.team_members (id) ON DELETE CASCADE,
  action public.team_attendance_action NOT NULL,
  zone_code public.pass_zone_code,
  device_id TEXT,
  recorded_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_attendance_member ON public.team_attendance (member_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_team_attendance_event ON public.team_attendance (event_id, created_at DESC);

-- Annonces équipe
CREATE TABLE IF NOT EXISTS public.team_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  priority public.team_announcement_priority NOT NULL DEFAULT 'normal',
  target_missions public.team_mission[],
  target_team_codes TEXT[],
  created_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_team_announcements_event ON public.team_announcements (event_id, published_at DESC);

-- Invitations staff
CREATE TABLE IF NOT EXISTS public.staff_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.team_members (id) ON DELETE CASCADE,
  invite_code TEXT NOT NULL UNIQUE,
  invite_token TEXT NOT NULL UNIQUE,
  invite_link TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  accepted_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_invitations_event ON public.staff_invitations (event_id);

-- Badges staff
CREATE TABLE IF NOT EXISTS public.team_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.team_members (id) ON DELETE CASCADE,
  badge_reference TEXT NOT NULL UNIQUE,
  qr_payload TEXT NOT NULL,
  holder_name TEXT NOT NULL,
  mission_label TEXT NOT NULL,
  zone_label TEXT,
  photo_url TEXT,
  signature TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_team_badges_member ON public.team_badges (member_id);
CREATE INDEX IF NOT EXISTS idx_team_badges_ref ON public.team_badges (badge_reference);

-- Audit équipe
CREATE TABLE IF NOT EXISTS public.team_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  member_id UUID REFERENCES public.team_members (id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  actor_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_team_audit_event ON public.team_audit_logs (event_id, created_at DESC);

ALTER TABLE public.event_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "team_roles_read" ON public.team_roles FOR SELECT USING (TRUE);
CREATE POLICY "team_permissions_read" ON public.team_permissions FOR SELECT USING (TRUE);
CREATE POLICY "event_teams_deny" ON public.event_teams FOR ALL USING (FALSE);
CREATE POLICY "team_members_deny" ON public.team_members FOR ALL USING (FALSE);
CREATE POLICY "team_shifts_deny" ON public.team_shifts FOR ALL USING (FALSE);
CREATE POLICY "team_attendance_deny" ON public.team_attendance FOR ALL USING (FALSE);
CREATE POLICY "team_announcements_deny" ON public.team_announcements FOR ALL USING (FALSE);
CREATE POLICY "staff_invitations_deny" ON public.staff_invitations FOR ALL USING (FALSE);
CREATE POLICY "team_badges_deny" ON public.team_badges FOR ALL USING (FALSE);
CREATE POLICY "team_audit_deny" ON public.team_audit_logs FOR ALL USING (FALSE);

-- Helpers
CREATE OR REPLACE FUNCTION public.assert_event_team_manage(p_event_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_scanner_manage(p_event_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.ensure_event_teams(p_event_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.ensure_event_pass_zones(p_event_id);
  INSERT INTO public.event_teams (event_id, team_code, label, sort_order) VALUES
    (p_event_id, 'direction', 'Direction événement', 10),
    (p_event_id, 'coordinateurs', 'Coordinateurs', 20),
    (p_event_id, 'accueil', 'Accueil', 30),
    (p_event_id, 'scanner', 'Scanner', 40),
    (p_event_id, 'securite', 'Sécurité', 50),
    (p_event_id, 'vip', 'VIP', 60),
    (p_event_id, 'partenaires', 'Partenaires', 70),
    (p_event_id, 'medias', 'Médias', 80),
    (p_event_id, 'technique', 'Technique', 90)
  ON CONFLICT (event_id, team_code) DO NOTHING;
  RETURN 9;
END;
$$;

CREATE OR REPLACE FUNCTION public.mission_to_staff_role(p_mission public.team_mission)
RETURNS public.event_staff_role
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_mission
    WHEN 'accueil' THEN 'accueil'::public.event_staff_role
    WHEN 'scanner' THEN 'scanner'::public.event_staff_role
    WHEN 'securite' THEN 'securite'::public.event_staff_role
    WHEN 'vip' THEN 'vip'::public.event_staff_role
    WHEN 'backstage' THEN 'backstage'::public.event_staff_role
    WHEN 'media' THEN 'media'::public.event_staff_role
    WHEN 'partenaire' THEN 'partenaire'::public.event_staff_role
    WHEN 'coordination' THEN 'coordinateur'::public.event_staff_role
    ELSE 'accueil'::public.event_staff_role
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
BEGIN
  FOR v_perm IN
    SELECT unnest(default_permissions) FROM public.team_roles WHERE mission = p_mission
  LOOP
    INSERT INTO public.staff_permissions (event_id, staff_id, permission, granted_by)
    VALUES (p_event_id, p_staff_id, v_perm, auth.uid())
    ON CONFLICT (event_id, staff_id, permission) DO NOTHING;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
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
  VALUES (p_event_id, p_member_id, p_action, auth.uid(), p_payload)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- Inviter un membre (téléphone, email, code, lien, QR)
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
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
  PERFORM public.ensure_event_teams(p_event_id);

  SELECT * INTO v_role FROM public.team_roles WHERE mission = p_mission;
  SELECT id INTO v_team_id FROM public.event_teams
  WHERE event_id = p_event_id AND team_code = coalesce(v_role.team_code, 'accueil')
  LIMIT 1;

  v_staff_id := public.upsert_event_staff(
    p_event_id,
    public.mission_to_staff_role(p_mission),
    p_display_name,
    p_user_id,
    p_email
  );

  UPDATE public.event_staff SET phone = coalesce(p_phone, phone) WHERE id = v_staff_id;

  v_zones := coalesce(v_role.default_zones, ARRAY['main_entrance']::public.pass_zone_code[]);

  INSERT INTO public.team_members (
    event_id, staff_id, team_id, mission, supervisor_id, member_status, zone_access
  ) VALUES (
    p_event_id, v_staff_id, v_team_id, p_mission, p_supervisor_id, 'invited', v_zones
  )
  ON CONFLICT (staff_id) DO UPDATE SET
    team_id = EXCLUDED.team_id,
    mission = EXCLUDED.mission,
    supervisor_id = coalesce(EXCLUDED.supervisor_id, team_members.supervisor_id),
    zone_access = EXCLUDED.zone_access,
    member_status = CASE WHEN team_members.member_status = 'inactive' THEN 'invited' ELSE team_members.member_status END,
    updated_at = NOW()
  RETURNING id INTO v_member_id;

  PERFORM public.grant_team_member_permissions(p_event_id, v_staff_id, p_mission);

  v_code := 'TEAM-' || upper(substring(encode(gen_random_bytes(3), 'hex') from 1 for 6));
  v_token := encode(gen_random_bytes(16), 'hex');
  v_link := 'invora://team/' || v_token;

  INSERT INTO public.staff_invitations (
    event_id, member_id, invite_code, invite_token, invite_link, phone, email, expires_at, created_by
  ) VALUES (
    p_event_id, v_member_id, v_code, v_token, v_link, p_phone, p_email,
    NOW() + INTERVAL '7 days', auth.uid()
  )
  RETURNING id INTO v_invite_id;

  v_badge_ref := 'BADGE-' || upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 8));
  v_badge_sig := encode(digest(v_member_id::TEXT || ':' || v_badge_ref, 'sha256'), 'hex');

  INSERT INTO public.team_badges (
    event_id, member_id, badge_reference, qr_payload, holder_name, mission_label, zone_label, photo_url, signature, expires_at
  ) VALUES (
    p_event_id, v_member_id, v_badge_ref, 'invora://badge/' || v_badge_ref,
    coalesce(p_display_name, 'Membre équipe'), v_role.label,
    (SELECT string_agg(z.label, ', ') FROM public.pass_zones z WHERE z.event_id = p_event_id AND z.zone_code = ANY(v_zones)),
    NULL, v_badge_sig, NOW() + INTERVAL '30 days'
  )
  ON CONFLICT (badge_reference) DO NOTHING;

  PERFORM public.log_team_audit(p_event_id, v_member_id, 'invite', jsonb_build_object('mission', p_mission, 'code', v_code));

  RETURN jsonb_build_object(
    'memberId', v_member_id,
    'staffId', v_staff_id,
    'inviteId', v_invite_id,
    'inviteCode', v_code,
    'inviteToken', v_token,
    'inviteLink', v_link,
    'badgeReference', v_badge_ref,
    'mission', p_mission,
    'missionLabel', v_role.label,
    'zoneAccess', v_zones
  );
END;
$$;

-- Activation invitation staff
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
BEGIN
  SELECT * INTO v_inv FROM public.staff_invitations
  WHERE invite_token = trim(p_invite_token) AND expires_at > NOW() AND accepted_at IS NULL
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'invite_invalid'; END IF;

  SELECT * INTO v_member FROM public.team_members WHERE id = v_inv.member_id;
  SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
  SELECT * INTO v_event FROM public.events WHERE id = v_inv.event_id;
  SELECT * INTO v_role FROM public.team_roles WHERE mission = v_member.mission;

  UPDATE public.team_members
  SET member_status = 'active', activated_at = NOW(), last_seen_at = NOW(), updated_at = NOW()
  WHERE id = v_member.id;

  UPDATE public.staff_invitations
  SET accepted_at = NOW(), accepted_by = auth.uid()
  WHERE id = v_inv.id;

  IF auth.uid() IS NOT NULL AND v_staff.user_id IS NULL THEN
    UPDATE public.event_staff SET user_id = auth.uid() WHERE id = v_staff.id;
    INSERT INTO public.event_roles (event_id, user_id, role)
    VALUES (v_inv.event_id, auth.uid(), 'staff')
    ON CONFLICT DO NOTHING;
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
    'memberStatus', 'active'
  );
END;
$$;

-- Réassignation rapide
CREATE OR REPLACE FUNCTION public.reassign_team_member(
  p_member_id UUID,
  p_mission public.team_mission DEFAULT NULL,
  p_team_code TEXT DEFAULT NULL,
  p_supervisor_id UUID DEFAULT NULL,
  p_zone_access public.pass_zone_code[] DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.team_members%ROWTYPE;
  v_team_id UUID;
  v_role public.team_roles%ROWTYPE;
BEGIN
  SELECT * INTO v_member FROM public.team_members WHERE id = p_member_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'member_not_found'; END IF;
  PERFORM public.assert_event_team_manage(v_member.event_id);

  IF p_mission IS NOT NULL THEN
    SELECT * INTO v_role FROM public.team_roles WHERE mission = p_mission;
    SELECT id INTO v_team_id FROM public.event_teams
    WHERE event_id = v_member.event_id AND team_code = coalesce(p_team_code, v_role.team_code)
    LIMIT 1;

    UPDATE public.team_members SET
      mission = p_mission,
      team_id = coalesce(v_team_id, team_id),
      zone_access = coalesce(p_zone_access, v_role.default_zones, zone_access),
      supervisor_id = coalesce(p_supervisor_id, supervisor_id),
      updated_at = NOW()
    WHERE id = p_member_id;

    UPDATE public.event_staff SET staff_role = public.mission_to_staff_role(p_mission)
    WHERE id = v_member.staff_id;

    PERFORM public.grant_team_member_permissions(v_member.event_id, v_member.staff_id, p_mission);
  ELSE
    UPDATE public.team_members SET
      supervisor_id = coalesce(p_supervisor_id, supervisor_id),
      zone_access = coalesce(p_zone_access, zone_access),
      updated_at = NOW()
    WHERE id = p_member_id;
  END IF;

  PERFORM public.log_team_audit(v_member.event_id, p_member_id, 'reassign', jsonb_build_object(
    'mission', p_mission, 'teamCode', p_team_code
  ));

  RETURN (SELECT row_to_json(m)::JSONB FROM public.team_members m WHERE m.id = p_member_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.deactivate_team_member(p_member_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_member public.team_members%ROWTYPE;
BEGIN
  SELECT * INTO v_member FROM public.team_members WHERE id = p_member_id;
  IF NOT FOUND THEN RETURN FALSE; END IF;
  PERFORM public.assert_event_team_manage(v_member.event_id);

  UPDATE public.team_members SET member_status = 'inactive', updated_at = NOW() WHERE id = p_member_id;
  UPDATE public.event_staff SET is_active = FALSE WHERE id = v_member.staff_id;
  UPDATE public.team_badges SET is_active = FALSE WHERE member_id = p_member_id;

  PERFORM public.log_team_audit(v_member.event_id, p_member_id, 'deactivate', '{}'::JSONB);
  RETURN TRUE;
END;
$$;

-- Planning
CREATE OR REPLACE FUNCTION public.upsert_team_shift(
  p_event_id UUID,
  p_member_id UUID,
  p_post_label TEXT,
  p_starts_at TIMESTAMPTZ,
  p_ends_at TIMESTAMPTZ,
  p_zone_code public.pass_zone_code DEFAULT NULL,
  p_supervisor_id UUID DEFAULT NULL,
  p_shift_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_id UUID;
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);

  IF p_shift_id IS NOT NULL THEN
    UPDATE public.team_shifts SET
      post_label = p_post_label, starts_at = p_starts_at, ends_at = p_ends_at,
      zone_code = p_zone_code, supervisor_id = p_supervisor_id
    WHERE id = p_shift_id AND event_id = p_event_id
    RETURNING id INTO v_id;
  ELSE
    INSERT INTO public.team_shifts (
      event_id, member_id, post_label, zone_code, supervisor_id, starts_at, ends_at, created_by
    ) VALUES (
      p_event_id, p_member_id, p_post_label, p_zone_code, p_supervisor_id, p_starts_at, p_ends_at, auth.uid()
    )
    RETURNING id INTO v_id;
  END IF;

  PERFORM public.log_team_audit(p_event_id, p_member_id, 'shift_upsert', jsonb_build_object('shiftId', v_id));
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_team_shifts(p_event_id UUID, p_from TIMESTAMPTZ DEFAULT NULL, p_to TIMESTAMPTZ DEFAULT NULL)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'memberId', s.member_id,
    'postLabel', s.post_label,
    'zoneCode', s.zone_code,
    'supervisorId', s.supervisor_id,
    'startsAt', s.starts_at,
    'endsAt', s.ends_at,
    'holderName', es.display_name,
    'mission', tm.mission
  ) ORDER BY s.starts_at), '[]'::JSONB)
  FROM public.team_shifts s
  JOIN public.team_members tm ON tm.id = s.member_id
  JOIN public.event_staff es ON es.id = tm.staff_id
  WHERE s.event_id = p_event_id
    AND (p_from IS NULL OR s.ends_at >= p_from)
    AND (p_to IS NULL OR s.starts_at <= p_to);
$$;

-- Pointage
CREATE OR REPLACE FUNCTION public.record_team_attendance(
  p_member_id UUID,
  p_action public.team_attendance_action,
  p_zone_code public.pass_zone_code DEFAULT NULL,
  p_device_id TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.team_members%ROWTYPE;
  v_id UUID;
  v_status public.team_member_status;
BEGIN
  SELECT * INTO v_member FROM public.team_members WHERE id = p_member_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'member_not_found'; END IF;

  v_status := CASE p_action
    WHEN 'arrived' THEN 'active'::public.team_member_status
    WHEN 'break_start' THEN 'on_break'::public.team_member_status
    WHEN 'break_end' THEN 'active'::public.team_member_status
    WHEN 'departed' THEN 'departed'::public.team_member_status
  END;

  INSERT INTO public.team_attendance (event_id, member_id, action, zone_code, device_id, recorded_by, notes)
  VALUES (v_member.event_id, p_member_id, p_action, p_zone_code, p_device_id, auth.uid(), p_notes)
  RETURNING id INTO v_id;

  UPDATE public.team_members
  SET member_status = v_status, last_seen_at = NOW(), updated_at = NOW()
  WHERE id = p_member_id;

  PERFORM public.log_team_audit(v_member.event_id, p_member_id, 'attendance', jsonb_build_object('action', p_action));
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_team_attendance_history(p_member_id UUID, p_limit INTEGER DEFAULT 50)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'action', a.action,
    'zoneCode', a.zone_code,
    'at', a.created_at,
    'notes', a.notes
  ) ORDER BY a.created_at DESC), '[]'::JSONB)
  FROM (
    SELECT * FROM public.team_attendance
    WHERE member_id = p_member_id
    ORDER BY created_at DESC
    LIMIT greatest(p_limit, 1)
  ) a;
$$;

-- Annonces
CREATE OR REPLACE FUNCTION public.create_team_announcement(
  p_event_id UUID,
  p_title TEXT,
  p_body TEXT,
  p_priority public.team_announcement_priority DEFAULT 'normal',
  p_target_missions public.team_mission[] DEFAULT NULL,
  p_target_team_codes TEXT[] DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_id UUID;
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
  INSERT INTO public.team_announcements (
    event_id, title, body, priority, target_missions, target_team_codes, created_by
  ) VALUES (
    p_event_id, p_title, p_body, p_priority, p_target_missions, p_target_team_codes, auth.uid()
  )
  RETURNING id INTO v_id;
  PERFORM public.log_team_audit(p_event_id, NULL, 'announcement', jsonb_build_object('announcementId', v_id));
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_team_announcements(p_event_id UUID, p_limit INTEGER DEFAULT 20)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id,
    'title', a.title,
    'body', a.body,
    'priority', a.priority,
    'publishedAt', a.published_at,
    'targetMissions', a.target_missions,
    'targetTeamCodes', a.target_team_codes
  ) ORDER BY a.published_at DESC), '[]'::JSONB)
  FROM (
    SELECT * FROM public.team_announcements
    WHERE event_id = p_event_id AND (expires_at IS NULL OR expires_at > NOW())
    ORDER BY published_at DESC
    LIMIT greatest(p_limit, 1)
  ) a;
$$;

-- Badge
CREATE OR REPLACE FUNCTION public.get_team_badge(p_badge_reference TEXT)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'badgeReference', b.badge_reference,
    'qrPayload', b.qr_payload,
    'holderName', b.holder_name,
    'missionLabel', b.mission_label,
    'zoneLabel', b.zone_label,
    'photoUrl', b.photo_url,
    'isActive', b.is_active,
    'issuedAt', b.issued_at,
    'expiresAt', b.expires_at,
    'eventId', b.event_id
  )
  FROM public.team_badges b
  WHERE b.badge_reference = trim(p_badge_reference) AND b.is_active = TRUE
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.verify_team_badge(p_badge_reference TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_badge public.team_badges%ROWTYPE;
DECLARE v_member public.team_members%ROWTYPE;
BEGIN
  SELECT * INTO v_badge FROM public.team_badges
  WHERE badge_reference = trim(p_badge_reference) AND is_active = TRUE
    AND (expires_at IS NULL OR expires_at > NOW())
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', FALSE, 'message', 'Badge introuvable ou expiré');
  END IF;

  SELECT * INTO v_member FROM public.team_members WHERE id = v_badge.member_id;

  RETURN jsonb_build_object(
    'valid', v_member.member_status IN ('active', 'on_break'),
    'holderName', v_badge.holder_name,
    'missionLabel', v_badge.mission_label,
    'zoneLabel', v_badge.zone_label,
    'memberStatus', v_member.member_status,
    'message', CASE WHEN v_member.member_status IN ('active', 'on_break') THEN 'Badge valide' ELSE 'Membre non actif' END
  );
END;
$$;

-- Organigramme
CREATE OR REPLACE FUNCTION public.get_event_team_org_chart(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.ensure_event_teams(p_event_id);
  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'teamCode', t.team_code,
      'label', t.label,
      'sortOrder', t.sort_order,
      'memberCount', (
        SELECT COUNT(*) FROM public.team_members m
        JOIN public.event_staff es ON es.id = m.staff_id
        WHERE m.team_id = t.id AND m.member_status NOT IN ('inactive', 'departed') AND es.is_active = TRUE
      ),
      'presentCount', (
        SELECT COUNT(*) FROM public.team_members m
        JOIN public.event_staff es ON es.id = m.staff_id
        WHERE m.team_id = t.id AND m.member_status IN ('active', 'on_break') AND es.is_active = TRUE
      )
    ) ORDER BY t.sort_order), '[]'::JSONB)
    FROM public.event_teams t
    WHERE t.event_id = p_event_id
  );
END;
$$;

-- Liste membres enrichie
CREATE OR REPLACE FUNCTION public.list_team_members(p_event_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', m.id,
    'staffId', m.staff_id,
    'displayName', es.display_name,
    'email', es.email,
    'phone', es.phone,
    'userId', es.user_id,
    'mission', m.mission,
    'missionLabel', tr.label,
    'teamCode', et.team_code,
    'teamLabel', et.label,
    'memberStatus', m.member_status,
    'zoneAccess', m.zone_access,
    'supervisorId', m.supervisor_id,
    'lastSeenAt', m.last_seen_at,
    'activatedAt', m.activated_at,
    'permissions', (
      SELECT coalesce(jsonb_agg(sp.permission), '[]'::JSONB)
      FROM public.staff_permissions sp WHERE sp.staff_id = m.staff_id
    ),
    'badgeReference', (
      SELECT b.badge_reference FROM public.team_badges b
      WHERE b.member_id = m.id AND b.is_active = TRUE ORDER BY b.issued_at DESC LIMIT 1
    ),
    'nextShift', (
      SELECT jsonb_build_object('startsAt', s.starts_at, 'endsAt', s.ends_at, 'postLabel', s.post_label)
      FROM public.team_shifts s
      WHERE s.member_id = m.id AND s.starts_at > NOW()
      ORDER BY s.starts_at LIMIT 1
    )
  ) ORDER BY et.sort_order NULLS LAST, m.created_at), '[]'::JSONB)
  FROM public.team_members m
  JOIN public.event_staff es ON es.id = m.staff_id
  LEFT JOIN public.event_teams et ON et.id = m.team_id
  LEFT JOIN public.team_roles tr ON tr.mission = m.mission
  WHERE m.event_id = p_event_id AND es.is_active = TRUE
    AND m.member_status <> 'inactive';
$$;

-- Dashboard commandement organisateur
CREATE OR REPLACE FUNCTION public.get_event_team_dashboard(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_scanner JSONB;
  v_total INTEGER;
  v_present INTEGER;
  v_absent INTEGER;
  v_on_break INTEGER;
BEGIN
  PERFORM public.assert_event_team_manage(p_event_id);
  PERFORM public.ensure_event_teams(p_event_id);

  SELECT COUNT(*) INTO v_total
  FROM public.team_members m
  JOIN public.event_staff es ON es.id = m.staff_id
  WHERE m.event_id = p_event_id AND es.is_active = TRUE AND m.member_status NOT IN ('inactive', 'departed');

  SELECT COUNT(*) INTO v_present
  FROM public.team_members m
  JOIN public.event_staff es ON es.id = m.staff_id
  WHERE m.event_id = p_event_id AND m.member_status = 'active' AND es.is_active = TRUE;

  SELECT COUNT(*) INTO v_on_break
  FROM public.team_members m
  WHERE m.event_id = p_event_id AND m.member_status = 'on_break';

  v_absent := greatest(v_total - v_present - v_on_break, 0);

  BEGIN
    v_scanner := public.get_event_scanner_staff_dashboard(p_event_id);
  EXCEPTION WHEN OTHERS THEN
    v_scanner := '{}'::JSONB;
  END;

  RETURN jsonb_build_object(
    'totalStaff', v_total,
    'present', v_present,
    'onBreak', v_on_break,
    'absent', v_absent,
    'late', 0,
    'activeScanners', coalesce((v_scanner->>'activeScanners')::INTEGER, 0),
    'orgChart', public.get_event_team_org_chart(p_event_id),
    'recentAnnouncements', public.list_team_announcements(p_event_id, 5),
    'scannerDashboard', v_scanner
  );
END;
$$;

-- Dashboard membre staff
CREATE OR REPLACE FUNCTION public.get_my_team_dashboard(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member public.team_members%ROWTYPE;
  v_staff public.event_staff%ROWTYPE;
  v_role public.team_roles%ROWTYPE;
  v_badge public.team_badges%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  SELECT m.* INTO v_member
  FROM public.team_members m
  JOIN public.event_staff es ON es.id = m.staff_id
  WHERE m.event_id = p_event_id AND es.user_id = auth.uid() AND es.is_active = TRUE
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', FALSE);
  END IF;

  SELECT * INTO v_staff FROM public.event_staff WHERE id = v_member.staff_id;
  SELECT * INTO v_role FROM public.team_roles WHERE mission = v_member.mission;
  SELECT * INTO v_badge FROM public.team_badges
  WHERE member_id = v_member.id AND is_active = TRUE
  ORDER BY issued_at DESC LIMIT 1;

  RETURN jsonb_build_object(
    'found', TRUE,
    'memberId', v_member.id,
    'displayName', v_staff.display_name,
    'mission', v_member.mission,
    'missionLabel', v_role.label,
    'memberStatus', v_member.member_status,
    'zoneAccess', v_member.zone_access,
    'permissions', (
      SELECT coalesce(jsonb_agg(sp.permission), '[]'::JSONB)
      FROM public.staff_permissions sp WHERE sp.staff_id = v_member.staff_id
    ),
    'badge', CASE WHEN v_badge.id IS NOT NULL THEN jsonb_build_object(
      'reference', v_badge.badge_reference,
      'qrPayload', v_badge.qr_payload,
      'missionLabel', v_badge.mission_label,
      'zoneLabel', v_badge.zone_label
    ) ELSE NULL END,
    'shifts', public.list_team_shifts(p_event_id, NOW() - INTERVAL '1 day', NOW() + INTERVAL '7 days'),
    'announcements', public.list_team_announcements(p_event_id, 10),
    'attendance', public.get_team_attendance_history(v_member.id, 20)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.invite_team_member(UUID, public.team_mission, TEXT, TEXT, TEXT, UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.activate_team_invite(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reassign_team_member(UUID, public.team_mission, TEXT, UUID, public.pass_zone_code[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.deactivate_team_member(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_team_shift(UUID, UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, public.pass_zone_code, UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_team_shifts(UUID, TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_team_attendance(UUID, public.team_attendance_action, public.pass_zone_code, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_team_attendance_history(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_team_announcement(UUID, TEXT, TEXT, public.team_announcement_priority, public.team_mission[], TEXT[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_team_announcements(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_team_badge(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_team_badge(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_team_org_chart(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_team_members(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_team_dashboard(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_team_dashboard(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_event_teams(UUID) TO authenticated;
