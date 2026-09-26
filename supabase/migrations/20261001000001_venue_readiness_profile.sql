-- Venue readiness — champs guidés pro/visiteur, publication durcie, logo obligatoire.
-- Additif : venue_profile JSONB + extensions RPC existantes.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) professional_venue_is_publishable — logo, horaires, accès INVORA, offre active
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.professional_venue_is_publishable(p_event public.events)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p_event.title IS NOT NULL AND length(trim(p_event.title)) > 0
    AND p_event.description IS NOT NULL AND length(trim(p_event.description)) > 0
    AND p_event.location_address IS NOT NULL AND length(trim(p_event.location_address)) > 0
    AND p_event.cover_url IS NOT NULL AND length(trim(p_event.cover_url)) > 0
    AND coalesce(p_event.venue_profile->>'contactPhone', '') <> ''
    AND coalesce(p_event.venue_profile->>'contactEmail', '') <> ''
    AND coalesce(p_event.venue_profile->>'openingHours', '') <> ''
    AND length(trim(coalesce(p_event.venue_profile->>'afterPurchaseInvora', ''))) >= 20
    AND length(trim(coalesce(p_event.venue_profile->>'onSiteOnly', ''))) >= 3
    AND EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = p_event.organizer_id
        AND a.status = 'approved'
        AND coalesce(a.logo_url, '') <> ''
        AND (a.logo_url ILIKE 'https://%' OR a.logo_url ILIKE 'http://%')
    )
    AND EXISTS (
      SELECT 1 FROM public.ticket_types tt
      WHERE tt.event_id = p_event.id AND tt.is_active = TRUE
    );
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 2) publish_professional_venue — garde is_publishable avant UPDATE
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.publish_professional_venue(p_event_id UUID)
RETURNS public.events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.events;
BEGIN
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  SELECT * INTO v_row FROM public.events
  WHERE id = p_event_id AND is_professional_venue;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;

  IF NOT public.professional_venue_is_publishable(v_row) THEN
    RAISE EXCEPTION 'professional_venue_profile_incomplete_or_unauthorized';
  END IF;

  UPDATE public.events
  SET visibility = 'public', status = 'published', published_at = COALESCE(published_at, NOW())
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  PERFORM public.log_event_audit('professional_venue_published', p_event_id, '{}'::JSONB);
  RETURN v_row;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 3) get_professional_venue_checklist — champs étendus
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_professional_venue_checklist(p_event_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'title', (e.title IS NOT NULL AND length(trim(e.title)) > 0),
    'description', (e.description IS NOT NULL AND length(trim(e.description)) > 0),
    'address', (e.location_address IS NOT NULL AND length(trim(e.location_address)) > 0),
    'coverImage', (e.cover_url IS NOT NULL AND length(trim(e.cover_url)) > 0),
    'contactPhone', (coalesce(e.venue_profile->>'contactPhone', '') <> ''),
    'contactEmail', (coalesce(e.venue_profile->>'contactEmail', '') <> ''),
    'openingHours', (coalesce(e.venue_profile->>'openingHours', '') <> ''),
    'afterPurchaseInvora', (length(trim(coalesce(e.venue_profile->>'afterPurchaseInvora', ''))) >= 20),
    'onSiteOnly', (length(trim(coalesce(e.venue_profile->>'onSiteOnly', ''))) >= 3),
    'logo', EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = e.organizer_id
        AND a.status = 'approved'
        AND coalesce(a.logo_url, '') <> ''
        AND (a.logo_url ILIKE 'https://%' OR a.logo_url ILIKE 'http://%')
    ),
    'hasActiveOffer', EXISTS (
      SELECT 1 FROM public.ticket_types tt
      WHERE tt.event_id = e.id AND tt.is_active = TRUE
    ),
    'applicationApproved', EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = e.organizer_id AND a.status = 'approved'
    ),
    'isPublishable', public.professional_venue_is_publishable(e)
  )
  FROM public.events e
  WHERE e.id = p_event_id;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) update_venue_profile — afterPurchaseInvora, onSiteOnly, venueFlags
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.update_venue_profile(
  UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT[], TEXT, TEXT
);

CREATE FUNCTION public.update_venue_profile(
  p_event_id UUID,
  p_contact_phone TEXT DEFAULT NULL,
  p_contact_email TEXT DEFAULT NULL,
  p_website TEXT DEFAULT NULL,
  p_social_links JSONB DEFAULT NULL,
  p_opening_hours TEXT DEFAULT NULL,
  p_about TEXT DEFAULT NULL,
  p_history TEXT DEFAULT NULL,
  p_gallery_urls TEXT[] DEFAULT NULL,
  p_accessibility TEXT DEFAULT NULL,
  p_parking TEXT DEFAULT NULL,
  p_after_purchase_invora TEXT DEFAULT NULL,
  p_on_site_only TEXT DEFAULT NULL,
  p_venue_flags JSONB DEFAULT NULL
)
RETURNS public.events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.events;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  UPDATE public.events SET
    venue_profile = venue_profile
      || jsonb_strip_nulls(jsonb_build_object(
        'contactPhone', p_contact_phone,
        'contactEmail', p_contact_email,
        'website', p_website,
        'socialLinks', p_social_links,
        'openingHours', p_opening_hours,
        'about', p_about,
        'history', p_history,
        'galleryUrls', CASE
          WHEN p_gallery_urls IS NULL THEN NULL
          ELSE to_jsonb(p_gallery_urls)
        END,
        'accessibility', p_accessibility,
        'parking', p_parking,
        'afterPurchaseInvora', p_after_purchase_invora,
        'onSiteOnly', p_on_site_only,
        'venueFlags', p_venue_flags
      ))
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_venue_profile(
  UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT[], TEXT, TEXT, TEXT, TEXT, JSONB
) TO authenticated;

COMMENT ON FUNCTION public.update_venue_profile IS
  'Profil vitrine établissement — inclut afterPurchaseInvora, onSiteOnly, venueFlags (lecture publique Phase 8).';

-- ─────────────────────────────────────────────────────────────────────────
-- 5) get_published_venue — exposer champs accès INVORA
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.get_published_venue(UUID);

CREATE FUNCTION public.get_published_venue(p_event_id UUID)
RETURNS TABLE (
  id UUID,
  slug TEXT,
  title TEXT,
  description TEXT,
  cover_url TEXT,
  location_address TEXT,
  city TEXT,
  establishment_type public.establishment_type,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  min_price_cents INTEGER,
  has_available_offer BOOLEAN,
  opening_hours TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  website TEXT,
  social_links JSONB,
  gallery_urls TEXT[],
  about TEXT,
  history TEXT,
  accessibility TEXT,
  parking TEXT,
  logo_url TEXT,
  after_purchase_invora TEXT,
  on_site_only TEXT,
  venue_flags JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH offer_stats AS (
    SELECT
      MIN(tt.price_cents)::INTEGER AS min_price_cents,
      bool_or(
        (tt.sale_starts_at IS NULL OR tt.sale_starts_at <= now())
        AND (tt.sale_ends_at IS NULL OR tt.sale_ends_at >= now())
        AND (tt.quantity IS NULL OR tt.sold_count < tt.quantity)
      ) AS has_available_offer
    FROM public.ticket_types tt
    WHERE tt.event_id = p_event_id
      AND tt.is_active = TRUE
  )
  SELECT
    e.id,
    e.slug,
    e.title,
    e.description,
    e.cover_url,
    e.location_address,
    a.city,
    a.establishment_type,
    e.starts_at,
    e.ends_at,
    e.location_lat,
    e.location_lng,
    os.min_price_cents,
    coalesce(os.has_available_offer, FALSE) AS has_available_offer,
    nullif(trim(e.venue_profile->>'openingHours'), '') AS opening_hours,
    coalesce(
      nullif(trim(e.venue_profile->>'contactPhone'), ''),
      nullif(trim(a.phone), '')
    ) AS contact_phone,
    coalesce(
      nullif(trim(e.venue_profile->>'contactEmail'), ''),
      nullif(trim(a.email), '')
    ) AS contact_email,
    coalesce(
      nullif(trim(e.venue_profile->>'website'), ''),
      nullif(trim(a.website), '')
    ) AS website,
    CASE
      WHEN jsonb_typeof(e.venue_profile->'socialLinks') = 'object'
      THEN e.venue_profile->'socialLinks'
      ELSE NULL
    END AS social_links,
    CASE
      WHEN jsonb_typeof(e.venue_profile->'galleryUrls') = 'array' THEN
        ARRAY(
          SELECT trim(x)
          FROM jsonb_array_elements_text(e.venue_profile->'galleryUrls') AS x
          WHERE trim(x) <> ''
            AND (x ILIKE 'https://%' OR x ILIKE 'http://%')
        )
      ELSE ARRAY[]::TEXT[]
    END AS gallery_urls,
    nullif(trim(e.venue_profile->>'about'), '') AS about,
    nullif(trim(e.venue_profile->>'history'), '') AS history,
    nullif(trim(e.venue_profile->>'accessibility'), '') AS accessibility,
    nullif(trim(e.venue_profile->>'parking'), '') AS parking,
    nullif(trim(a.logo_url), '') AS logo_url,
    nullif(trim(e.venue_profile->>'afterPurchaseInvora'), '') AS after_purchase_invora,
    nullif(trim(e.venue_profile->>'onSiteOnly'), '') AS on_site_only,
    CASE
      WHEN jsonb_typeof(e.venue_profile->'venueFlags') = 'object'
      THEN e.venue_profile->'venueFlags'
      ELSE NULL
    END AS venue_flags
  FROM public.events e
  JOIN public.professional_applications a
    ON a.organizer_id = e.organizer_id AND a.status = 'approved'
  LEFT JOIN offer_stats os ON TRUE
  WHERE e.id = p_event_id
    AND e.is_professional_venue
    AND e.visibility = 'public'
    AND e.status IN ('published', 'live')
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_published_venue(UUID) TO anon, authenticated;

COMMENT ON FUNCTION public.get_published_venue IS
  'Détail public établissement — inclut afterPurchaseInvora, onSiteOnly, venueFlags, logo.';

-- ─────────────────────────────────────────────────────────────────────────
-- 6) update_establishment_logo — logo modifiable après approbation dossier
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.update_establishment_logo(p_logo_url TEXT)
RETURNS public.professional_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_logo TEXT := nullif(trim(p_logo_url), '');
  v_row public.professional_applications;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF v_logo IS NULL OR (
    v_logo NOT ILIKE 'https://%' AND v_logo NOT ILIKE 'http://%'
  ) THEN
    RAISE EXCEPTION 'logo_required';
  END IF;

  UPDATE public.professional_applications
  SET logo_url = v_logo, updated_at = now()
  WHERE organizer_id = v_uid AND status = 'approved'
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'no_approved_application'; END IF;
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_establishment_logo(TEXT) TO authenticated;
