-- PHASE 5.1 — Recherche avancée Explorer (DATA + RPC)
-- Étend list_published_venues (rétrocompatible via defaults).
-- Ajoute : date, prix, disponibilité, rayon, tri, min_price_cents, has_available_offer, distance_km.
-- Ne touche pas PayTech, checkout, Wallet, scanner, agenda, favoris, notifications.

-- ─────────────────────────────────────────────────────────────────────────
-- Indexes (uniquement utiles à la découverte / offres publiques)
-- ─────────────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_ticket_types_event_active_price
  ON public.ticket_types (event_id, price_cents)
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_events_starts_at
  ON public.events (starts_at)
  WHERE starts_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_events_discovery_published
  ON public.events (published_at DESC NULLS LAST)
  WHERE is_professional_venue = TRUE
    AND visibility = 'public'
    AND status IN ('published', 'live');

-- ─────────────────────────────────────────────────────────────────────────
-- Remplace list_published_venues (signature élargie, defaults = ancien comportement)
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.list_published_venues(TEXT, TEXT, TEXT, INTEGER, INTEGER);

CREATE OR REPLACE FUNCTION public.list_published_venues(
  p_search TEXT DEFAULT NULL,
  p_establishment_type TEXT DEFAULT NULL,
  p_city TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 30,
  p_offset INTEGER DEFAULT 0,
  p_start_at TIMESTAMPTZ DEFAULT NULL,
  p_end_at TIMESTAMPTZ DEFAULT NULL,
  p_min_price_cents INTEGER DEFAULT NULL,
  p_max_price_cents INTEGER DEFAULT NULL,
  p_available_only BOOLEAN DEFAULT FALSE,
  p_lat DOUBLE PRECISION DEFAULT NULL,
  p_lng DOUBLE PRECISION DEFAULT NULL,
  p_radius_km DOUBLE PRECISION DEFAULT NULL,
  p_sort TEXT DEFAULT 'recent'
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
  location_lng DOUBLE PRECISION,
  min_price_cents INTEGER,
  has_available_offer BOOLEAN,
  distance_km DOUBLE PRECISION
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH
  gps AS (
    SELECT
      (p_lat IS NOT NULL AND p_lng IS NOT NULL
        AND p_lat BETWEEN -90 AND 90
        AND p_lng BETWEEN -180 AND 180) AS has_gps,
      (p_radius_km IS NOT NULL AND p_radius_km > 0) AS has_radius,
      p_lat AS lat,
      p_lng AS lng,
      p_radius_km AS radius_km,
      lower(coalesce(nullif(trim(p_sort), ''), 'recent')) AS sort_mode
  ),
  offer_stats AS (
    SELECT
      tt.event_id,
      MIN(tt.price_cents)::INTEGER AS min_price_cents,
      bool_or(
        (tt.sale_starts_at IS NULL OR tt.sale_starts_at <= now())
        AND (tt.sale_ends_at IS NULL OR tt.sale_ends_at >= now())
        AND (tt.quantity IS NULL OR tt.sold_count < tt.quantity)
      ) AS has_available_offer,
      bool_or(
        (p_min_price_cents IS NULL OR tt.price_cents >= p_min_price_cents)
        AND (p_max_price_cents IS NULL OR tt.price_cents <= p_max_price_cents)
      ) AS matches_price,
      bool_or(
        (p_min_price_cents IS NULL OR tt.price_cents >= p_min_price_cents)
        AND (p_max_price_cents IS NULL OR tt.price_cents <= p_max_price_cents)
        AND (tt.sale_starts_at IS NULL OR tt.sale_starts_at <= now())
        AND (tt.sale_ends_at IS NULL OR tt.sale_ends_at >= now())
        AND (tt.quantity IS NULL OR tt.sold_count < tt.quantity)
      ) AS matches_price_available
    FROM public.ticket_types tt
    WHERE tt.is_active = TRUE
    GROUP BY tt.event_id
  ),
  base AS (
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
      e.location_lat,
      e.location_lng,
      e.published_at,
      os.min_price_cents,
      coalesce(os.has_available_offer, FALSE) AS has_available_offer,
      CASE
        WHEN (SELECT has_gps FROM gps)
          AND e.location_lat IS NOT NULL
          AND e.location_lng IS NOT NULL
        THEN (
          6371.0 * acos(
            least(
              1.0,
              greatest(
                -1.0,
                cos(radians((SELECT lat FROM gps)))
                  * cos(radians(e.location_lat))
                  * cos(radians(e.location_lng) - radians((SELECT lng FROM gps)))
                  + sin(radians((SELECT lat FROM gps)))
                  * sin(radians(e.location_lat))
              )
            )
          )
        )
        ELSE NULL
      END AS distance_km
    FROM public.events e
    JOIN public.professional_applications a
      ON a.organizer_id = e.organizer_id AND a.status = 'approved'
    LEFT JOIN offer_stats os ON os.event_id = e.id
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
      AND (p_start_at IS NULL OR (e.starts_at IS NOT NULL AND e.starts_at >= p_start_at))
      AND (p_end_at IS NULL OR (e.starts_at IS NOT NULL AND e.starts_at <= p_end_at))
      AND (
        (p_min_price_cents IS NULL AND p_max_price_cents IS NULL)
        OR coalesce(os.matches_price, FALSE)
      )
      AND (
        NOT coalesce(p_available_only, FALSE)
        OR (
          CASE
            WHEN p_min_price_cents IS NOT NULL OR p_max_price_cents IS NOT NULL
              THEN coalesce(os.matches_price_available, FALSE)
            ELSE coalesce(os.has_available_offer, FALSE)
          END
        )
      )
      AND (
        NOT ((SELECT has_gps FROM gps) AND (SELECT has_radius FROM gps))
        OR (
          e.location_lat IS NOT NULL
          AND e.location_lng IS NOT NULL
          AND (
            6371.0 * acos(
              least(
                1.0,
                greatest(
                  -1.0,
                  cos(radians((SELECT lat FROM gps)))
                    * cos(radians(e.location_lat))
                    * cos(radians(e.location_lng) - radians((SELECT lng FROM gps)))
                    + sin(radians((SELECT lat FROM gps)))
                    * sin(radians(e.location_lat))
                )
              )
            )
          ) <= (SELECT radius_km FROM gps)
        )
      )
  )
  SELECT
    b.id,
    b.slug,
    b.title,
    b.description,
    b.cover_url,
    b.location_address,
    b.city,
    b.establishment_type,
    b.starts_at,
    b.location_lat,
    b.location_lng,
    b.min_price_cents,
    b.has_available_offer,
    b.distance_km
  FROM base b, gps
  ORDER BY
    CASE
      WHEN gps.sort_mode = 'nearest' AND gps.has_gps THEN b.distance_km
      ELSE NULL
    END ASC NULLS LAST,
    CASE
      WHEN gps.sort_mode = 'price_asc' THEN b.min_price_cents
      ELSE NULL
    END ASC NULLS LAST,
    CASE
      WHEN gps.sort_mode = 'price_desc' THEN b.min_price_cents
      ELSE NULL
    END DESC NULLS LAST,
    CASE
      WHEN gps.sort_mode = 'date_asc' THEN b.starts_at
      ELSE NULL
    END ASC NULLS LAST,
    CASE
      WHEN gps.sort_mode = 'nearest' AND NOT gps.has_gps THEN 0
      WHEN gps.sort_mode IN ('recent', 'nearest', 'price_asc', 'price_desc', 'date_asc') THEN 0
      ELSE 0
    END,
    b.published_at DESC NULLS LAST,
    b.title ASC
  LIMIT LEAST(GREATEST(p_limit, 1), 60)
  OFFSET GREATEST(p_offset, 0);
$$;

GRANT EXECUTE ON FUNCTION public.list_published_venues(
  TEXT, TEXT, TEXT, INTEGER, INTEGER,
  TIMESTAMPTZ, TIMESTAMPTZ, INTEGER, INTEGER, BOOLEAN,
  DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, TEXT
) TO anon, authenticated;

COMMENT ON FUNCTION public.list_published_venues IS
  'Phase 5.1 — découverte Explorer : search/catégorie/ville/date/prix/dispo/rayon/tri. '
  'Rétrocompatible (defaults). min_price_cents / has_available_offer / distance_km. '
  'Pas de données privées. Événements passés non exclus (comportement historique).';
