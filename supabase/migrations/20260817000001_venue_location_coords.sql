-- Phase 1 localisation — expose & write events.location_lat / location_lng
-- Colonnes déjà présentes (20250601000034). Aucune destruction de données.
-- Ne touche pas PayTech, checkout, tickets, scanner, wallet.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) list_published_venues — ajoute lat/lng (nullable)
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.list_published_venues(TEXT, TEXT, TEXT, INTEGER, INTEGER);

CREATE OR REPLACE FUNCTION public.list_published_venues(
  p_search TEXT DEFAULT NULL,
  p_establishment_type TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 30,
  p_offset INTEGER DEFAULT 0
)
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
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    e.id, e.slug, e.title, e.description, e.cover_url, e.location_address,
    a.city, a.establishment_type, e.starts_at,
    e.location_lat, e.location_lng
  FROM public.events e
  JOIN public.professional_applications a
    ON a.organizer_id = e.organizer_id AND a.status = 'approved'
  WHERE e.is_professional_venue
    AND e.visibility = 'public'
    AND e.status IN ('published', 'live')
    AND (p_search IS NULL OR trim(p_search) = '' OR (
      e.title ILIKE '%' || trim(p_search) || '%'
      OR a.city ILIKE '%' || trim(p_search) || '%'
      OR a.establishment_type::TEXT ILIKE '%' || trim(p_search) || '%'
    ))
    AND (p_establishment_type IS NULL OR a.establishment_type::TEXT = p_establishment_type)
    AND (p_city IS NULL OR trim(p_city) = '' OR a.city ILIKE '%' || trim(p_city) || '%')
  ORDER BY e.published_at DESC NULLS LAST
  LIMIT LEAST(GREATEST(p_limit, 1), 60)
  OFFSET GREATEST(p_offset, 0);
$$;

GRANT EXECUTE ON FUNCTION public.list_published_venues(TEXT, TEXT, TEXT, INTEGER, INTEGER) TO anon, authenticated;

COMMENT ON FUNCTION public.list_published_venues IS
  'Découverte visiteur — lieux pro publiés. location_lat/lng nullable (Phase 1 localisation).';

-- ─────────────────────────────────────────────────────────────────────────
-- 2) get_published_venue — détail public d’un lieu (même filtre sécurité)
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_published_venue(p_event_id UUID)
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
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    e.id, e.slug, e.title, e.description, e.cover_url, e.location_address,
    a.city, a.establishment_type, e.starts_at,
    e.location_lat, e.location_lng
  FROM public.events e
  JOIN public.professional_applications a
    ON a.organizer_id = e.organizer_id AND a.status = 'approved'
  WHERE e.id = p_event_id
    AND e.is_professional_venue
    AND e.visibility = 'public'
    AND e.status IN ('published', 'live')
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_published_venue(UUID) TO anon, authenticated;

COMMENT ON FUNCTION public.get_published_venue IS
  'Phase 1 — détail public établissement pour fiche localisation / offres.';

-- ─────────────────────────────────────────────────────────────────────────
-- 3) update_venue_basics — optionnellement écrire lat/lng (jamais inventées)
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.update_venue_basics(UUID, TEXT, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.update_venue_basics(
  p_event_id UUID,
  p_title TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_location_address TEXT DEFAULT NULL,
  p_cover_url TEXT DEFAULT NULL,
  p_location_lat DOUBLE PRECISION DEFAULT NULL,
  p_location_lng DOUBLE PRECISION DEFAULT NULL
)
RETURNS public.events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.events;
BEGIN
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  -- Coords : les deux ensemble, bornes valides, sinon on ignore (pas d’écriture partielle).
  IF p_location_lat IS NOT NULL AND p_location_lng IS NOT NULL THEN
    IF p_location_lat < -90 OR p_location_lat > 90
       OR p_location_lng < -180 OR p_location_lng > 180 THEN
      RAISE EXCEPTION 'invalid_coordinates';
    END IF;
  END IF;

  UPDATE public.events SET
    title = COALESCE(NULLIF(trim(p_title), ''), title),
    description = COALESCE(p_description, description),
    location_address = COALESCE(NULLIF(trim(p_location_address), ''), location_address),
    location = COALESCE(NULLIF(trim(p_location_address), ''), location),
    cover_url = COALESCE(p_cover_url, cover_url),
    location_lat = CASE
      WHEN p_location_lat IS NOT NULL AND p_location_lng IS NOT NULL THEN p_location_lat
      ELSE location_lat
    END,
    location_lng = CASE
      WHEN p_location_lat IS NOT NULL AND p_location_lng IS NOT NULL THEN p_location_lng
      ELSE location_lng
    END
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;

  PERFORM public.log_event_audit('professional_venue_basics_updated', p_event_id, '{}'::JSONB);
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_venue_basics(UUID, TEXT, TEXT, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION)
  TO authenticated;

COMMENT ON FUNCTION public.update_venue_basics IS
  'Basics établissement pro — lat/lng optionnels (Phase 1).';
