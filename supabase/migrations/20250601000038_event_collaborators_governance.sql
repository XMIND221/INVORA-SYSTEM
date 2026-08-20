-- PHASE 38 — Event Collaborators Governance + Activity Log
-- Back-office collaborators (distinct from team_members terrain)

-- ─── management_mode on events ───
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS management_mode TEXT NOT NULL DEFAULT 'solo'
  CHECK (management_mode IN ('solo', 'collaborative'));

-- ─── Enums ───
DO $$ BEGIN
  CREATE TYPE public.collaborator_role_id AS ENUM (
    'invitations', 'billetterie', 'communication', 'jour_j', 'equipe'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.collaborator_status AS ENUM (
    'pending', 'accepted', 'declined', 'suspended'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ─── Tables ───
CREATE TABLE IF NOT EXISTS public.event_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  role_id public.collaborator_role_id NOT NULL,
  status public.collaborator_status NOT NULL DEFAULT 'pending',
  invite_token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES auth.users (id),
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_collaborators_event ON public.event_collaborators (event_id);
CREATE INDEX IF NOT EXISTS idx_event_collaborators_user ON public.event_collaborators (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_event_collaborators_token ON public.event_collaborators (invite_token);

CREATE UNIQUE INDEX IF NOT EXISTS idx_event_collaborators_phone_role
  ON public.event_collaborators (event_id, phone, role_id)
  WHERE phone IS NOT NULL AND length(trim(phone)) > 0;

CREATE TABLE IF NOT EXISTS public.event_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action_key TEXT NOT NULL,
  action_label TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_activity_log_event ON public.event_activity_log (event_id, created_at DESC);

-- ─── Hub modules par rôle collaborateur ───
CREATE OR REPLACE FUNCTION public.collaborator_hub_modules(p_role public.collaborator_role_id)
RETURNS TEXT[]
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_role
    WHEN 'invitations' THEN ARRAY['mes-acces','invitations','invites','pass-digitaux']
    WHEN 'billetterie' THEN ARRAY['billets','wallet','statistiques']
    WHEN 'communication' THEN ARRAY['studio','supports']
    WHEN 'jour_j' THEN ARRAY['scanner-share','statistiques']
    WHEN 'equipe' THEN ARRAY['equipe']
    ELSE ARRAY[]::TEXT[]
  END;
$$;

CREATE OR REPLACE FUNCTION public.is_event_administrator(p_event_id UUID, p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = p_event_id AND e.organizer_id = p_user_id
  );
$$;

CREATE OR REPLACE FUNCTION public.get_event_collaborator_row(
  p_event_id UUID,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS public.event_collaborators
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.*
  FROM public.event_collaborators c
  WHERE c.event_id = p_event_id
    AND c.user_id = p_user_id
    AND c.status = 'accepted'
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.assert_event_administrator(p_event_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_administrator(p_event_id) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.assert_event_collaborator_module(
  p_event_id UUID,
  p_module TEXT,
  p_user_id UUID DEFAULT auth.uid()
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_collab public.event_collaborators%ROWTYPE;
BEGIN
  IF public.is_event_administrator(p_event_id, p_user_id) THEN RETURN; END IF;

  SELECT * INTO v_collab FROM public.get_event_collaborator_row(p_event_id, p_user_id);
  IF NOT FOUND THEN RAISE EXCEPTION 'forbidden'; END IF;

  IF NOT (p_module = ANY (public.collaborator_hub_modules(v_collab.role_id))) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.assert_event_governance_access(
  p_event_id UUID,
  p_module TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF public.is_event_administrator(p_event_id) THEN RETURN; END IF;
  IF p_module IS NOT NULL THEN
    PERFORM public.assert_event_collaborator_module(p_event_id, p_module);
    RETURN;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.event_collaborators c
    WHERE c.event_id = p_event_id AND c.user_id = auth.uid() AND c.status = 'accepted'
  ) THEN RETURN; END IF;
  RAISE EXCEPTION 'forbidden';
END;
$$;

-- ─── Activity ───
CREATE OR REPLACE FUNCTION public.append_event_activity(
  p_event_id UUID,
  p_action_key TEXT,
  p_action_label TEXT,
  p_metadata JSONB DEFAULT '{}'::JSONB,
  p_actor_name TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_name TEXT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  PERFORM public.assert_event_governance_access(p_event_id);

  v_name := coalesce(nullif(trim(p_actor_name), ''), (
    SELECT coalesce(p.full_name, p.email, 'Utilisateur')
    FROM public.profiles p WHERE p.id = auth.uid()
  ));

  INSERT INTO public.event_activity_log (
    event_id, actor_user_id, actor_name, action_key, action_label, metadata
  ) VALUES (
    p_event_id, auth.uid(), v_name, trim(p_action_key), trim(p_action_label), coalesce(p_metadata, '{}'::JSONB)
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_event_activity(
  p_event_id UUID,
  p_limit INTEGER DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_governance_access(p_event_id);

  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', a.id,
      'userName', a.actor_name,
      'action', a.action_label,
      'actionKey', a.action_key,
      'at', a.created_at,
      'metadata', a.metadata
    ) ORDER BY a.created_at DESC)
    FROM (
      SELECT * FROM public.event_activity_log
      WHERE event_id = p_event_id
      ORDER BY created_at DESC
      LIMIT greatest(1, least(p_limit, 200))
    ) a
  ), '[]'::JSONB);
END;
$$;

-- ─── Management mode ───
CREATE OR REPLACE FUNCTION public.set_event_management_mode(
  p_event_id UUID,
  p_mode TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_event_administrator(p_event_id);
  IF p_mode NOT IN ('solo', 'collaborative') THEN RAISE EXCEPTION 'invalid_mode'; END IF;

  UPDATE public.events SET management_mode = p_mode, updated_at = NOW()
  WHERE id = p_event_id;

  RETURN jsonb_build_object('eventId', p_event_id, 'managementMode', p_mode);
END;
$$;

-- ─── Invite collaborator ───
CREATE OR REPLACE FUNCTION public.invite_event_collaborator(
  p_event_id UUID,
  p_display_name TEXT,
  p_role_id public.collaborator_role_id,
  p_phone TEXT DEFAULT NULL,
  p_whatsapp TEXT DEFAULT NULL,
  p_email TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_token TEXT;
  v_link TEXT;
  v_name TEXT;
BEGIN
  PERFORM public.assert_event_administrator(p_event_id);
  IF trim(coalesce(p_display_name, '')) = '' THEN RAISE EXCEPTION 'invalid_name'; END IF;

  v_token := encode(gen_random_bytes(24), 'hex');
  v_link := coalesce(
    current_setting('app.settings.public_url', TRUE),
    'https://invora.app'
  ) || '/public/collaborate?token=' || v_token;

  INSERT INTO public.event_collaborators (
    event_id, display_name, phone, whatsapp, email, role_id, invite_token, invited_by
  ) VALUES (
    p_event_id,
    trim(p_display_name),
    nullif(trim(coalesce(p_phone, '')), ''),
    nullif(trim(coalesce(p_whatsapp, p_phone, '')), ''),
    nullif(trim(coalesce(p_email, '')), ''),
    p_role_id,
    v_token,
    auth.uid()
  )
  RETURNING id INTO v_id;

  v_name := coalesce((
    SELECT coalesce(full_name, email, 'Administrateur') FROM public.profiles WHERE id = auth.uid()
  ), 'Administrateur');

  PERFORM public.append_event_activity(
    p_event_id,
    'collaborator.invited',
    'a invité ' || trim(p_display_name) || ' (' || p_role_id::TEXT || ')',
    jsonb_build_object('collaboratorId', v_id, 'roleId', p_role_id),
    v_name
  );

  RETURN jsonb_build_object(
    'id', v_id,
    'inviteToken', v_token,
    'inviteLink', v_link,
    'roleId', p_role_id,
    'status', 'pending'
  );
END;
$$;

-- ─── Activate collaborator invite ───
CREATE OR REPLACE FUNCTION public.activate_collaborator_invite(
  p_invite_token TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_collab public.event_collaborators%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_modules TEXT[];
BEGIN
  SELECT * INTO v_collab FROM public.event_collaborators
  WHERE invite_token = trim(p_invite_token) AND status = 'pending'
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'invite_invalid'; END IF;

  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_collab.event_id;

  UPDATE public.event_collaborators SET
    user_id = auth.uid(),
    status = 'accepted',
    responded_at = NOW(),
    updated_at = NOW()
  WHERE id = v_collab.id;

  UPDATE public.events SET management_mode = 'collaborative', updated_at = NOW()
  WHERE id = v_collab.event_id AND management_mode = 'solo';

  v_modules := public.collaborator_hub_modules(v_collab.role_id);

  PERFORM public.append_event_activity(
    v_collab.event_id,
    'collaborator.accepted',
    v_collab.display_name || ' a accepté l''invitation',
    jsonb_build_object('collaboratorId', v_collab.id, 'roleId', v_collab.role_id),
    v_collab.display_name
  );

  RETURN jsonb_build_object(
    'eventId', v_collab.event_id,
    'eventTitle', v_event.title,
    'collaboratorId', v_collab.id,
    'roleId', v_collab.role_id,
    'displayName', v_collab.display_name,
    'status', 'accepted',
    'hubModules', to_jsonb(v_modules),
    'managementMode', v_event.management_mode
  );
END;
$$;

-- ─── Decline collaborator invite (invitee) ───
CREATE OR REPLACE FUNCTION public.decline_collaborator_invite(
  p_invite_token TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_collab public.event_collaborators%ROWTYPE;
BEGIN
  SELECT * INTO v_collab FROM public.event_collaborators
  WHERE invite_token = trim(p_invite_token) AND status = 'pending'
  LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'invite_invalid'; END IF;

  UPDATE public.event_collaborators SET
    status = 'declined',
    responded_at = NOW(),
    updated_at = NOW()
  WHERE id = v_collab.id;

  INSERT INTO public.event_activity_log (
    event_id, actor_user_id, actor_name, action_key, action_label, metadata
  ) VALUES (
    v_collab.event_id,
    auth.uid(),
    v_collab.display_name,
    'collaborator.declined',
    v_collab.display_name || ' a refusé l''invitation',
    jsonb_build_object('collaboratorId', v_collab.id)
  );

  RETURN jsonb_build_object('collaboratorId', v_collab.id, 'status', 'declined');
END;
$$;

-- ─── Update status (admin suspend / admin cannot fake accept) ───
CREATE OR REPLACE FUNCTION public.update_collaborator_status(
  p_collaborator_id UUID,
  p_status public.collaborator_status
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_collab public.event_collaborators%ROWTYPE;
  v_label TEXT;
BEGIN
  SELECT * INTO v_collab FROM public.event_collaborators WHERE id = p_collaborator_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'collaborator_not_found'; END IF;

  PERFORM public.assert_event_administrator(v_collab.event_id);

  IF p_status = 'accepted' THEN
    IF v_collab.status <> 'suspended' OR v_collab.user_id IS NULL THEN
      RAISE EXCEPTION 'use_activate_invite';
    END IF;
  END IF;

  UPDATE public.event_collaborators SET
    status = p_status,
    responded_at = CASE WHEN p_status IN ('declined', 'suspended') THEN NOW() ELSE responded_at END,
    updated_at = NOW()
  WHERE id = p_collaborator_id;

  v_label := CASE p_status
    WHEN 'suspended' THEN v_collab.display_name || ' a été suspendu(e)'
    WHEN 'declined' THEN v_collab.display_name || ' — invitation refusée'
    WHEN 'pending' THEN v_collab.display_name || ' — invitation renvoyée'
    ELSE v_collab.display_name || ' — statut ' || p_status::TEXT
  END;

  PERFORM public.append_event_activity(
    v_collab.event_id,
    'collaborator.status_' || p_status::TEXT,
    v_label,
    jsonb_build_object('collaboratorId', v_collab.id, 'status', p_status)
  );

  RETURN jsonb_build_object('id', v_collab.id, 'status', p_status);
END;
$$;

-- ─── Resend invite ───
CREATE OR REPLACE FUNCTION public.resend_collaborator_invite(
  p_collaborator_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_collab public.event_collaborators%ROWTYPE;
  v_token TEXT;
  v_link TEXT;
BEGIN
  SELECT * INTO v_collab FROM public.event_collaborators WHERE id = p_collaborator_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'collaborator_not_found'; END IF;
  PERFORM public.assert_event_administrator(v_collab.event_id);

  v_token := encode(gen_random_bytes(24), 'hex');
  v_link := coalesce(current_setting('app.settings.public_url', TRUE), 'https://invora.app')
    || '/public/collaborate?token=' || v_token;

  UPDATE public.event_collaborators SET
    invite_token = v_token,
    status = 'pending',
    invited_at = NOW(),
    updated_at = NOW()
  WHERE id = p_collaborator_id;

  RETURN jsonb_build_object(
    'id', v_collab.id,
    'inviteToken', v_token,
    'inviteLink', v_link,
    'status', 'pending'
  );
END;
$$;

-- ─── List collaborators ───
CREATE OR REPLACE FUNCTION public.list_event_collaborators(
  p_event_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mode TEXT;
  v_is_admin BOOLEAN;
BEGIN
  v_is_admin := public.is_event_administrator(p_event_id);

  IF NOT v_is_admin AND NOT EXISTS (
    SELECT 1 FROM public.event_collaborators c
    WHERE c.event_id = p_event_id AND c.user_id = auth.uid() AND c.status = 'accepted'
  ) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  SELECT management_mode INTO v_mode FROM public.events WHERE id = p_event_id;

  RETURN jsonb_build_object(
    'managementMode', coalesce(v_mode, 'solo'),
    'collaborators', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'id', c.id,
        'displayName', c.display_name,
        'phone', c.phone,
        'whatsapp', c.whatsapp,
        'email', c.email,
        'roleId', c.role_id,
        'status', c.status,
        'inviteToken', CASE WHEN v_is_admin THEN c.invite_token ELSE NULL END,
        'inviteLink', CASE WHEN v_is_admin THEN
          coalesce(current_setting('app.settings.public_url', TRUE), 'https://invora.app')
            || '/public/collaborate?token=' || c.invite_token
          ELSE NULL END,
        'invitedAt', c.invited_at,
        'respondedAt', c.responded_at,
        'userId', c.user_id,
        'hubModules', to_jsonb(public.collaborator_hub_modules(c.role_id))
      ) ORDER BY c.invited_at)
      FROM public.event_collaborators c
      WHERE c.event_id = p_event_id
        AND (v_is_admin OR c.user_id = auth.uid())
    ), '[]'::JSONB)
  );
END;
$$;

-- ─── Finalize governance at publish ───
CREATE OR REPLACE FUNCTION public.finalize_event_governance(
  p_event_id UUID,
  p_management_mode TEXT DEFAULT 'solo',
  p_collaborators JSONB DEFAULT '[]'::JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_role public.collaborator_role_id;
BEGIN
  PERFORM public.assert_event_administrator(p_event_id);
  IF p_management_mode NOT IN ('solo', 'collaborative') THEN RAISE EXCEPTION 'invalid_mode'; END IF;

  UPDATE public.events SET management_mode = p_management_mode, updated_at = NOW()
  WHERE id = p_event_id;

  IF p_management_mode = 'collaborative' AND jsonb_array_length(coalesce(p_collaborators, '[]'::JSONB)) > 0 THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_collaborators)
    LOOP
      v_role := (v_item->>'roleId')::public.collaborator_role_id;
      PERFORM public.invite_event_collaborator(
        p_event_id,
        v_item->>'displayName',
        v_role,
        v_item->>'phone',
        v_item->>'whatsapp',
        v_item->>'email'
      );
    END LOOP;
  END IF;

  PERFORM public.append_event_activity(
    p_event_id,
    'event.created',
    CASE WHEN p_management_mode = 'collaborative'
      THEN 'a créé l''événement en mode collaboratif'
      ELSE 'a créé l''événement en mode solo'
    END,
    jsonb_build_object('managementMode', p_management_mode)
  );

  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'managementMode', p_management_mode,
    'collaboratorCount', jsonb_array_length(coalesce(p_collaborators, '[]'::JSONB))
  );
END;
$$;

-- ─── Collaborator dashboard ───
CREATE OR REPLACE FUNCTION public.get_my_collaborator_dashboard(
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_collab public.event_collaborators%ROWTYPE;
  v_event public.events%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT c.* INTO v_collab
  FROM public.event_collaborators c
  WHERE c.user_id = auth.uid() AND c.status = 'accepted'
    AND (p_event_id IS NULL OR c.event_id = p_event_id)
  ORDER BY c.responded_at DESC NULLS LAST
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', FALSE);
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = v_collab.event_id;

  RETURN jsonb_build_object(
    'found', TRUE,
    'eventId', v_collab.event_id,
    'eventTitle', v_event.title,
    'collaboratorId', v_collab.id,
    'roleId', v_collab.role_id,
    'displayName', v_collab.display_name,
    'status', v_collab.status,
    'hubModules', to_jsonb(public.collaborator_hub_modules(v_collab.role_id)),
    'managementMode', v_event.management_mode
  );
END;
$$;

-- ─── Extend get_user_permissions ───
CREATE OR REPLACE FUNCTION public.get_user_permissions(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_active public.user_role;
  v_roles public.user_role[];
  v_permissions JSONB;
  v_event_roles JSONB;
  v_event_collaborators JSONB;
BEGIN
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF p_user_id <> auth.uid() AND NOT public.user_has_permission('admin.global', auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'access_denied';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'profile_not_found'; END IF;

  v_active := COALESCE(v_profile.active_role, v_profile.primary_role);
  v_roles := public.get_user_available_roles(p_user_id);

  IF NOT v_active = ANY (v_roles) THEN
    v_active := v_profile.primary_role;
  END IF;

  SELECT COALESCE(jsonb_agg(rp.permission ORDER BY rp.permission), '[]'::JSONB)
  INTO v_permissions
  FROM public.role_permissions rp
  WHERE rp.role = v_active OR (v_active = 'admin' AND rp.role = 'admin');

  IF v_active = 'admin' THEN
    SELECT COALESCE(jsonb_agg(DISTINCT rp.permission ORDER BY rp.permission), '[]'::JSONB)
    INTO v_permissions
    FROM public.role_permissions rp;
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'eventId', er.event_id,
    'role', er.role,
    'eventTitle', e.title
  ) ORDER BY e.title), '[]'::JSONB)
  INTO v_event_roles
  FROM public.event_roles er
  JOIN public.events e ON e.id = er.event_id
  WHERE er.user_id = p_user_id;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'eventId', c.event_id,
    'roleId', c.role_id,
    'status', c.status,
    'eventTitle', e.title,
    'hubModules', to_jsonb(public.collaborator_hub_modules(c.role_id))
  ) ORDER BY e.title), '[]'::JSONB)
  INTO v_event_collaborators
  FROM public.event_collaborators c
  JOIN public.events e ON e.id = c.event_id
  WHERE c.user_id = p_user_id AND c.status = 'accepted';

  RETURN jsonb_build_object(
    'userId', p_user_id,
    'primaryRole', v_profile.primary_role,
    'activeRole', v_active,
    'availableRoles', to_jsonb(v_roles),
    'permissions', v_permissions,
    'eventRoles', v_event_roles,
    'eventCollaborators', v_event_collaborators
  );
END;
$$;

-- ─── RLS: deny direct access ───
ALTER TABLE public.event_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS event_collaborators_deny ON public.event_collaborators;
CREATE POLICY event_collaborators_deny ON public.event_collaborators FOR ALL USING (FALSE);

DROP POLICY IF EXISTS event_activity_log_deny ON public.event_activity_log;
CREATE POLICY event_activity_log_deny ON public.event_activity_log FOR ALL USING (FALSE);

-- ─── Grants ───
GRANT EXECUTE ON FUNCTION public.collaborator_hub_modules(public.collaborator_role_id) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_event_administrator(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assert_event_administrator(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assert_event_collaborator_module(UUID, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assert_event_governance_access(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.append_event_activity(UUID, TEXT, TEXT, JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_event_activity(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_event_management_mode(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.invite_event_collaborator(UUID, TEXT, public.collaborator_role_id, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.activate_collaborator_invite(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.decline_collaborator_invite(TEXT) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.update_collaborator_status(UUID, public.collaborator_status) TO authenticated;
GRANT EXECUTE ON FUNCTION public.resend_collaborator_invite(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_event_collaborators(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_event_governance(UUID, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_collaborator_dashboard(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_permissions(UUID) TO authenticated;

COMMENT ON TABLE public.event_collaborators IS
  'Back-office collaborators — distinct from team_members (terrain). Never grants administrator.';
