-- Un invité colle seulement son code personnel (ex. INV-DD3492-9FE29E9A) dans « Accès ».
-- Cette fonction retrouve l'événement de ce code et renvoie uniquement sa référence publique
-- (le slug déjà présent dans les liens partagés). Le numéro reste vérifié ensuite par
-- claim_inviter_guest_access : le code seul ne donne jamais l'accès.

CREATE OR REPLACE FUNCTION public.resolve_guest_code_event(p_code TEXT)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_secret TEXT := public.normalize_claim_secret(p_code);
  v_ref TEXT;
BEGIN
  IF v_secret IS NULL OR length(v_secret) < 10 THEN
    RETURN NULL;
  END IF;

  SELECT coalesce(nullif(e.slug, ''), e.id::TEXT) INTO v_ref
  FROM public.invitations i
  JOIN public.events e ON e.id = i.event_id
  WHERE public.normalize_claim_secret(i.unique_code) = v_secret
    AND i.status NOT IN ('cancelled', 'expired')
    AND e.universe = 'inviter'
    AND e.status <> 'archived'::public.event_status
  ORDER BY i.created_at DESC
  LIMIT 1;

  RETURN v_ref;
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_guest_code_event(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_guest_code_event(TEXT) TO anon, authenticated;

COMMENT ON FUNCTION public.resolve_guest_code_event(TEXT) IS
  'Code invité seul → référence publique de l''événement. Le numéro est vérifié au moment de la récupération.';
