-- PHASE 23 — Roles & Permissions Engine

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS active_role public.user_role;

-- Rôles additionnels (multi-rôles)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  role public.user_role NOT NULL,
  source TEXT NOT NULL DEFAULT 'grant',
  granted_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user ON public.user_roles (user_id);

-- Permissions par rôle
CREATE TABLE IF NOT EXISTS public.role_permissions (
  role public.user_role NOT NULL,
  permission TEXT NOT NULL,
  PRIMARY KEY (role, permission)
);

-- Organisations
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  owner_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'organizer', 'scanner', 'partner', 'member')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organization_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_org_members_user ON public.organization_members (user_id);

-- Seed permissions
INSERT INTO public.role_permissions (role, permission) VALUES
  ('participant', 'wallet.view'),
  ('participant', 'profile.view'),
  ('participant', 'home.participant'),
  ('organisateur', 'wallet.view'),
  ('organisateur', 'profile.view'),
  ('organisateur', 'home.organizer'),
  ('organisateur', 'events.view'),
  ('organisateur', 'events.create'),
  ('organisateur', 'events.manage'),
  ('organisateur', 'scanner.use'),
  ('organisateur', 'finance.view'),
  ('organisateur', 'partners.manage'),
  ('organisateur', 'analytics.view'),
  ('scanner', 'profile.view'),
  ('scanner', 'home.scanner'),
  ('scanner', 'scanner.use'),
  ('partenaire', 'wallet.view'),
  ('partenaire', 'profile.view'),
  ('partenaire', 'home.partner'),
  ('partenaire', 'finance.partner'),
  ('partenaire', 'analytics.view'),
  ('admin', 'wallet.view'),
  ('admin', 'profile.view'),
  ('admin', 'home.admin'),
  ('admin', 'events.view'),
  ('admin', 'events.create'),
  ('admin', 'events.manage'),
  ('admin', 'scanner.use'),
  ('admin', 'finance.view'),
  ('admin', 'finance.partner'),
  ('admin', 'partners.manage'),
  ('admin', 'analytics.view'),
  ('admin', 'admin.audit'),
  ('admin', 'admin.global')
ON CONFLICT DO NOTHING;

-- Synchroniser primary_role → user_roles
CREATE OR REPLACE FUNCTION public.sync_user_roles_from_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role, source, is_active)
  VALUES (NEW.id, NEW.primary_role, 'primary', TRUE)
  ON CONFLICT (user_id, role) DO UPDATE SET is_active = TRUE;

  IF NEW.active_role IS NULL THEN
    NEW.active_role := NEW.primary_role;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_sync_user_roles ON public.profiles;
CREATE TRIGGER profiles_sync_user_roles
  BEFORE INSERT OR UPDATE OF primary_role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_user_roles_from_profile();

-- Backfill
INSERT INTO public.user_roles (user_id, role, source, is_active)
SELECT id, primary_role, 'primary', TRUE FROM public.profiles
ON CONFLICT (user_id, role) DO NOTHING;

UPDATE public.profiles SET active_role = primary_role WHERE active_role IS NULL;

-- Rôles disponibles pour un utilisateur
CREATE OR REPLACE FUNCTION public.get_user_available_roles(p_user_id UUID DEFAULT auth.uid())
RETURNS public.user_role[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(array_agg(DISTINCT r ORDER BY r), ARRAY[]::public.user_role[])
  FROM (
    SELECT p.primary_role AS r FROM public.profiles p WHERE p.id = p_user_id
    UNION
    SELECT ur.role AS r FROM public.user_roles ur
    WHERE ur.user_id = p_user_id AND ur.is_active = TRUE
    UNION
    SELECT 'scanner'::public.user_role
    FROM public.event_roles er
    WHERE er.user_id = p_user_id AND er.role = 'scanner'
    UNION
    SELECT 'partenaire'::public.user_role
    FROM public.partners pt WHERE pt.user_id = p_user_id
  ) x;
$$;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT active_role FROM public.profiles WHERE id = auth.uid()),
    (SELECT primary_role FROM public.profiles WHERE id = auth.uid()),
    'participant'::public.user_role
  );
$$;

CREATE OR REPLACE FUNCTION public.user_has_permission(
  p_permission TEXT,
  p_user_id UUID DEFAULT auth.uid(),
  p_role public.user_role DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role public.user_role;
BEGIN
  IF p_user_id IS NULL OR p_user_id <> auth.uid() THEN
    IF NOT public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role) THEN
      RETURN FALSE;
    END IF;
  END IF;

  v_role := COALESCE(p_role, public.current_user_role());

  IF v_role = 'admin' THEN RETURN TRUE; END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.role_permissions rp
    WHERE rp.role = v_role AND rp.permission = p_permission
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.assert_permission(p_permission TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.user_has_permission(p_permission) THEN
    PERFORM public.log_security_event('access_denied', jsonb_build_object('permission', p_permission));
    RAISE EXCEPTION 'access_denied';
  END IF;
END;
$$;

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

  RETURN jsonb_build_object(
    'userId', p_user_id,
    'primaryRole', v_profile.primary_role,
    'activeRole', v_active,
    'availableRoles', to_jsonb(v_roles),
    'permissions', v_permissions,
    'eventRoles', v_event_roles
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_navigation_for_role(p_role public.user_role DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_role public.user_role := COALESCE(p_role, public.current_user_role());
BEGIN
  RETURN CASE v_role
    WHEN 'participant' THEN jsonb_build_object(
      'defaultTab', 'accueil',
      'tabs', jsonb_build_array(
        jsonb_build_object('id', 'accueil', 'label', 'Accueil', 'icon', 'home', 'order', 1),
        jsonb_build_object('id', 'wallet', 'label', 'Wallet', 'icon', 'wallet', 'order', 2),
        jsonb_build_object('id', 'compte', 'label', 'Compte', 'icon', 'person', 'order', 3)
      )
    )
    WHEN 'organisateur' THEN jsonb_build_object(
      'defaultTab', 'accueil',
      'tabs', jsonb_build_array(
        jsonb_build_object('id', 'accueil', 'label', 'Accueil', 'icon', 'home', 'order', 1),
        jsonb_build_object('id', 'evenements', 'label', 'Expériences', 'icon', 'ticket', 'order', 2),
        jsonb_build_object('id', 'scanner', 'label', 'Scanner', 'icon', 'scan', 'order', 3),
        jsonb_build_object('id', 'compte', 'label', 'Compte', 'icon', 'person', 'order', 4)
      )
    )
    WHEN 'partenaire' THEN jsonb_build_object(
      'defaultTab', 'accueil',
      'tabs', jsonb_build_array(
        jsonb_build_object('id', 'accueil', 'label', 'Accueil', 'icon', 'home', 'order', 1),
        jsonb_build_object('id', 'finance', 'label', 'Commissions', 'icon', 'cash', 'order', 2),
        jsonb_build_object('id', 'wallet', 'label', 'Wallet', 'icon', 'wallet', 'order', 3),
        jsonb_build_object('id', 'compte', 'label', 'Compte', 'icon', 'person', 'order', 4)
      )
    )
    WHEN 'scanner' THEN jsonb_build_object(
      'defaultTab', 'scanner',
      'tabs', jsonb_build_array(
        jsonb_build_object('id', 'scanner', 'label', 'Scanner', 'icon', 'scan', 'order', 1),
        jsonb_build_object('id', 'compte', 'label', 'Compte', 'icon', 'person', 'order', 2)
      )
    )
    WHEN 'admin' THEN jsonb_build_object(
      'defaultTab', 'accueil',
      'tabs', jsonb_build_array(
        jsonb_build_object('id', 'accueil', 'label', 'Dashboard', 'icon', 'home', 'order', 1),
        jsonb_build_object('id', 'evenements', 'label', 'Organisation', 'icon', 'business', 'order', 2),
        jsonb_build_object('id', 'finance', 'label', 'Finance', 'icon', 'card', 'order', 3),
        jsonb_build_object('id', 'compte', 'label', 'Compte', 'icon', 'person', 'order', 4)
      )
    )
    ELSE jsonb_build_object(
      'defaultTab', 'accueil',
      'tabs', jsonb_build_array(
        jsonb_build_object('id', 'accueil', 'label', 'Accueil', 'icon', 'home', 'order', 1),
        jsonb_build_object('id', 'compte', 'label', 'Compte', 'icon', 'person', 'order', 2)
      )
    )
  END;
END;
$$;

CREATE OR REPLACE FUNCTION public.switch_active_role(p_role public.user_role)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_roles public.user_role[];
  v_before public.user_role;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  v_roles := public.get_user_available_roles(auth.uid());
  IF NOT p_role = ANY (v_roles) THEN
    PERFORM public.log_security_event('role_switch_denied', jsonb_build_object('requested_role', p_role));
    RAISE EXCEPTION 'access_denied';
  END IF;

  SELECT active_role INTO v_before FROM public.profiles WHERE id = auth.uid();

  UPDATE public.profiles
  SET active_role = p_role, updated_at = NOW()
  WHERE id = auth.uid();

  PERFORM public.log_security_event('role_switched', jsonb_build_object(
    'from', v_before,
    'to', p_role
  ));

  RETURN public.get_user_permissions(auth.uid());
END;
$$;

CREATE OR REPLACE FUNCTION public.log_security_event(
  p_action TEXT,
  p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    p_action,
    'security',
    auth.uid(),
    p_metadata || jsonb_build_object('ip', current_setting('request.headers', TRUE))
  )
  RETURNING id INTO v_id;
  RETURN v_id;
EXCEPTION WHEN OTHERS THEN
  INSERT INTO public.audit_logs (actor_id, action, entity_type, metadata)
  VALUES (auth.uid(), p_action, 'security', p_metadata)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- Renforcer RPC finance : permission obligatoire
CREATE OR REPLACE FUNCTION public.get_organizer_finance_dashboard(p_organizer_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('finance.view');
  IF p_organizer_id IS NULL OR p_organizer_id <> auth.uid() THEN
    PERFORM public.assert_permission('admin.global');
  END IF;
  RETURN (
    SELECT jsonb_build_object(
      'balance', public.get_organizer_balance_summary(p_organizer_id),
      'stats', (
        SELECT jsonb_build_object(
          'revenueFcfa', COALESCE(SUM(fs.gross_fcfa), 0),
          'invoraCommissionFcfa', COALESCE(SUM(fs.invora_commission_fcfa), 0),
          'partnerCommissionFcfa', COALESCE(SUM(fs.partner_commission_fcfa), 0),
          'settlementCount', COUNT(*)::INTEGER,
          'vendreCount', COALESCE(SUM(CASE WHEN fs.universe = 'vendre' THEN 1 ELSE 0 END), 0)::INTEGER,
          'inviterCount', COALESCE(SUM(CASE WHEN fs.universe = 'inviter' THEN 1 ELSE 0 END), 0)::INTEGER
        )
        FROM public.finance_settlements fs
        JOIN public.events e ON e.id = fs.event_id
        WHERE e.organizer_id = p_organizer_id AND fs.payment_status = 'paid'
      ),
      'pricingVersion', 'inviter-v1 / vendre-v1',
      'commissionVersion', 'partner-inviter-v1 / partner-vendre-v1',
      'currency', 'XOF'
    )
  );
END;
$$;

-- RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_roles_select_own" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.user_has_permission('admin.global'));

CREATE POLICY "role_permissions_read" ON public.role_permissions
  FOR SELECT USING (TRUE);

CREATE POLICY "organizations_select_member" ON public.organizations
  FOR SELECT USING (
    owner_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.organization_members om
      WHERE om.organization_id = organizations.id AND om.user_id = auth.uid()
    )
    OR public.user_has_permission('admin.global')
  );

CREATE POLICY "org_members_select_own" ON public.organization_members
  FOR SELECT USING (user_id = auth.uid() OR public.user_has_permission('admin.global'));

GRANT EXECUTE ON FUNCTION public.get_user_available_roles(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_has_permission(TEXT, UUID, public.user_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.assert_permission(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_permissions(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_navigation_for_role(public.user_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.switch_active_role(public.user_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_security_event(TEXT, JSONB) TO authenticated;
