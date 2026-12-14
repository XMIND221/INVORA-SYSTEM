-- La page d’invitation doit lire la description (noms, phrase, notes invité).
-- Le secret de claim reste hors de ce JSON.

CREATE OR REPLACE FUNCTION public.get_public_claim_preview(p_key TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
BEGIN
  SELECT * INTO v_event
  FROM public.events
  WHERE (id::TEXT = p_key OR slug = p_key)
    AND universe = 'inviter'
    AND status <> 'archived'::public.event_status
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'id', v_event.id,
    'slug', v_event.slug,
    'title', v_event.title,
    'startsAt', v_event.starts_at,
    'endsAt', v_event.ends_at,
    'location', coalesce(v_event.location, ''),
    'coverUrl', v_event.cover_url,
    'status', v_event.status::TEXT,
    'description', coalesce(v_event.description, '')
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_public_claim_preview(TEXT) TO anon, authenticated;
