-- Masque events.claim_secret_code à PostgREST (anon / authenticated).
-- Un GRANT SELECT au niveau TABLE autorise toutes les colonnes ; un REVOKE
-- colonne est sans effet (même leçon que ticket_types / sold_count).
-- Liste blanche : révoquer SELECT table, ré-accorder toutes les colonnes
-- sauf le secret. Les RPC SECURITY DEFINER (ensure_event_claim_secret,
-- publish_experience) lisent toujours la colonne en tant que owner.

DO $$
DECLARE
  cols text;
BEGIN
  SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum)
  INTO cols
  FROM pg_attribute
  WHERE attrelid = 'public.events'::regclass
    AND attnum > 0
    AND NOT attisdropped
    AND attname <> 'claim_secret_code';

  IF cols IS NULL OR length(cols) = 0 THEN
    RAISE EXCEPTION 'events column whitelist empty';
  END IF;

  EXECUTE 'REVOKE SELECT ON public.events FROM PUBLIC, anon, authenticated';
  EXECUTE format('GRANT SELECT (%s) ON public.events TO authenticated', cols);
  EXECUTE format('GRANT SELECT (%s) ON public.events TO anon', cols);
END $$;

-- Staff / scanner / partner ne reçoivent plus le secret via to_jsonb(event).
-- L'organisateur le lit uniquement via ensure_event_claim_secret.
CREATE OR REPLACE FUNCTION public.get_event_by_slug_or_id(p_key TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_metrics public.event_metrics%ROWTYPE;
  v_is_staff BOOLEAN;
  v_public_ok BOOLEAN;
BEGIN
  SELECT * INTO v_event FROM public.events
  WHERE id::TEXT = p_key OR slug = p_key
  LIMIT 1;

  IF NOT FOUND THEN RETURN NULL; END IF;

  v_is_staff := v_event.organizer_id = auth.uid()
    OR public.has_event_role(v_event.id, ARRAY['owner', 'organizer', 'staff', 'scanner', 'partner']);

  IF v_is_staff THEN
    SELECT * INTO v_metrics FROM public.event_metrics WHERE event_id = v_event.id;
    RETURN jsonb_build_object(
      'event', to_jsonb(v_event) - 'claim_secret_code',
      'metrics', to_jsonb(v_metrics)
    );
  END IF;

  v_public_ok := v_event.visibility = 'public' AND v_event.status IN ('published', 'live');
  IF v_public_ok AND v_event.is_professional_venue THEN
    v_public_ok := EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = v_event.organizer_id AND a.status = 'approved'
    );
  END IF;

  IF NOT v_public_ok THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN jsonb_build_object(
    'event', jsonb_build_object(
      'id', v_event.id,
      'slug', v_event.slug,
      'title', v_event.title,
      'description', v_event.description,
      'cover_url', v_event.cover_url,
      'location', v_event.location,
      'location_address', v_event.location_address,
      'starts_at', v_event.starts_at,
      'ends_at', v_event.ends_at,
      'location_lat', v_event.location_lat,
      'location_lng', v_event.location_lng,
      'status', v_event.status,
      'visibility', v_event.visibility,
      'universe', v_event.universe,
      'is_professional_venue', v_event.is_professional_venue,
      'venue_profile', jsonb_build_object(
        'openingHours', v_event.venue_profile->>'openingHours',
        'contactPhone', v_event.venue_profile->>'contactPhone',
        'contactEmail', v_event.venue_profile->>'contactEmail',
        'website', v_event.venue_profile->>'website',
        'socialLinks', v_event.venue_profile->'socialLinks',
        'galleryUrls', v_event.venue_profile->'galleryUrls',
        'about', v_event.venue_profile->>'about',
        'history', v_event.venue_profile->>'history',
        'accessibility', v_event.venue_profile->>'accessibility',
        'parking', v_event.venue_profile->>'parking'
      )
    ),
    'metrics', NULL
  );
END;
$$;

-- event-media : lecture publique limitée aux couvertures / galeries.
-- Le propriétaire lit tout son dossier. Les visuels Explorer restent publics.
DROP POLICY IF EXISTS "event_media_select_public" ON storage.objects;
CREATE POLICY "event_media_select_public" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'event-media'
    AND (
      (storage.foldername(name))[2] IN ('covers', 'gallery')
      OR (
        auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );

NOTIFY pgrst, 'reload schema';
