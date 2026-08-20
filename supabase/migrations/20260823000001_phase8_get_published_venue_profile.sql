-- PHASE 8 — Profil public établissement (VISITEUR)
-- Étend get_published_venue : offres agrégées + champs publics venue_profile.
-- Aucune nouvelle table. Ne touche pas PayTech, checkout, Wallet, scanner, Auth.
-- Colonnes explicites uniquement — jamais SELECT * — jamais professional_applications privées.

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
  parking TEXT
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
    nullif(trim(e.venue_profile->>'contactPhone'), '') AS contact_phone,
    nullif(trim(e.venue_profile->>'contactEmail'), '') AS contact_email,
    nullif(trim(e.venue_profile->>'website'), '') AS website,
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
    nullif(trim(e.venue_profile->>'parking'), '') AS parking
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
  'Phase 8 — profil public établissement. Même filtre que list_published_venues. '
  'Champs venue_profile publics uniquement (horaires, contact lieu, galerie http). '
  'Aucun secret, payout, QR, token, document candidature.';
