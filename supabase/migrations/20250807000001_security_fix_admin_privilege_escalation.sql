-- SECURITY FIX (Phase 1B, critique #1) — Élévation de privilège vers 'admin'
--
-- Problème constaté par audit :
-- 1) `is_super_admin()` passait 'admin'::user_role en dur en 3e argument à
--    `user_has_permission()`, qui court-circuitait immédiatement sur
--    `IF v_role = 'admin' THEN RETURN TRUE` — donc TOUT appelant authentifié,
--    quel que soit son vrai rôle, obtenait `is_super_admin() = TRUE`.
-- 2) Le contrôle interne "l'appelant doit être admin pour consulter les
--    permissions d'un tiers" à l'intérieur de `user_has_permission()` avait
--    le même défaut (appel récursif avec p_role='admin' forcé).
-- 3) `handle_new_user()` et `ensure_auth_profile()` faisaient confiance à
--    `raw_user_meta_data->>'primary_role'` fourni par le client à
--    l'inscription, sans jamais exclure la valeur 'admin'.
-- 4) La policy RLS `profiles_update_own` n'avait pas de `WITH CHECK`,
--    permettant à un utilisateur de modifier son propre `primary_role`/
--    `active_role` vers 'admin' via un simple UPDATE REST direct.
--
-- Correctif : cette migration ne modifie aucun fichier existant (les
-- migrations déjà appliquées ne sont jamais éditées en place) — elle
-- redéfinit (CREATE OR REPLACE) les fonctions concernées avec la logique
-- corrigée, et ajoute un trigger bloquant le changement direct de rôle par
-- le client.

-- 1) user_has_permission : le contrôle "l'appelant est-il admin ?" doit lire
--    le vrai rôle stocké de l'appelant, jamais un rôle imposé par le paramètre.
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
  IF auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;

  IF p_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  IF p_user_id <> auth.uid() THEN
    -- Consulter la permission d'un tiers exige que l'appelant soit
    -- RÉELLEMENT admin (rôle stocké en base), jamais un rôle fourni en
    -- paramètre par l'appelant lui-même.
    IF public.current_user_role() <> 'admin'::public.user_role THEN
      RETURN FALSE;
    END IF;
  END IF;

  -- p_role n'est plus utilisé pour déterminer le rôle vérifié : seul le
  -- rôle réellement stocké de l'appelant (current_user_role()) fait foi.
  -- Le paramètre est conservé pour compatibilité de signature (fonctions
  -- appelantes existantes) mais n'a plus d'effet sur le résultat.
  v_role := public.current_user_role();

  IF v_role = 'admin' THEN RETURN TRUE; END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.role_permissions rp
    WHERE rp.role = v_role AND rp.permission = p_permission
  );
END;
$$;

-- 2) is_super_admin : ne plus jamais forcer p_role='admin' en dur — laisser
--    user_has_permission() résoudre le vrai rôle de l'appelant.
CREATE OR REPLACE FUNCTION public.is_super_admin(p_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.user_has_permission('admin.global', p_user_id);
$$;

-- 3) handle_new_user : refuser 'admin' fourni par le client à l'inscription.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_requested_role public.user_role;
BEGIN
  v_requested_role := COALESCE((NEW.raw_user_meta_data ->> 'primary_role')::public.user_role, 'participant');
  IF v_requested_role = 'admin' THEN
    v_requested_role := 'participant';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, primary_role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL),
    v_requested_role
  );
  RETURN NEW;
END;
$$;

-- 4) ensure_auth_profile : même garde-fou.
CREATE OR REPLACE FUNCTION public.ensure_auth_profile()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, primary_role, active_role)
  SELECT
    u.id,
    u.email,
    COALESCE(u.raw_user_meta_data ->> 'full_name', NULL),
    CASE
      WHEN (u.raw_user_meta_data ->> 'primary_role') = 'admin' THEN 'organisateur'::public.user_role
      ELSE COALESCE((u.raw_user_meta_data ->> 'primary_role')::public.user_role, 'organisateur')
    END,
    CASE
      WHEN (u.raw_user_meta_data ->> 'active_role') = 'admin' THEN 'organisateur'::public.user_role
      ELSE COALESCE((u.raw_user_meta_data ->> 'active_role')::public.user_role, 'organisateur')
    END
  FROM auth.users u
  WHERE u.id = v_uid
  ON CONFLICT (id) DO NOTHING;

  RETURN v_uid;
END;
$$;

-- 5) Empêcher le changement direct de primary_role/active_role par le
--    client via un UPDATE REST sur profiles (profiles_update_own n'avait
--    pas de WITH CHECK). Les fonctions SECURITY DEFINER légitimes
--    (switch_active_role, platform_admin_*) s'exécutent avec les
--    privilèges de leur propriétaire (current_user devient le
--    propriétaire de la fonction, jamais 'authenticated'/'anon') et ne
--    sont donc jamais bloquées par ce trigger.
CREATE OR REPLACE FUNCTION public.prevent_direct_role_self_elevation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF NEW.primary_role IS DISTINCT FROM OLD.primary_role
       OR NEW.active_role IS DISTINCT FROM OLD.active_role THEN
      RAISE EXCEPTION 'role_change_forbidden_direct_update'
        USING DETAIL = 'primary_role/active_role must be changed via a SECURITY DEFINER function (switch_active_role, platform_admin_*), not a direct profiles UPDATE.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_prevent_role_self_elevation ON public.profiles;
CREATE TRIGGER profiles_prevent_role_self_elevation
  BEFORE UPDATE OF primary_role, active_role ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_direct_role_self_elevation();
