-- Fix get_scanner_session_context : STABLE + INSERT via ensure_event_scanner_gates
-- PostgREST exécute les RPC STABLE en transaction read-only → erreur 25006

CREATE OR REPLACE FUNCTION public.get_scanner_session_context(p_event_id UUID DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_event public.events%ROWTYPE;
  v_profile public.profiles%ROWTYPE;
  v_team_role public.scanner_team_role;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_uid;

  IF p_event_id IS NOT NULL THEN
    SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  ELSE
    SELECT e.* INTO v_event
    FROM public.events e
    WHERE e.status IN ('published', 'live')
      AND (
        e.organizer_id = v_uid
        OR public.has_event_role(e.id, ARRAY['scanner', 'staff', 'organizer', 'owner'])
      )
    ORDER BY e.starts_at NULLS LAST
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN RAISE EXCEPTION 'no_scanner_event'; END IF;

  IF NOT public.has_event_role(v_event.id, ARRAY['scanner', 'staff', 'organizer', 'owner']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  PERFORM public.ensure_event_scanner_gates(v_event.id);

  SELECT team_role INTO v_team_role FROM public.scanner_team_members
  WHERE event_id = v_event.id AND user_id = v_uid LIMIT 1;

  RETURN jsonb_build_object(
    'eventId', v_event.id,
    'eventTitle', v_event.title,
    'gateCode', 'main',
    'agentName', COALESCE(v_profile.full_name, 'Agent scanner'),
    'teamRole', COALESCE(v_team_role::TEXT, 'scanner_agent')
  );
END;
$$;
