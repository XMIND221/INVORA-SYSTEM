-- Phase 2 — code LIEU-XXXXXX : découverte rapide des établissements professionnels.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS venue_discovery_code TEXT;

COMMENT ON COLUMN public.events.venue_discovery_code IS
  'Code public INVORA (LIEU-XXXXXX) pour retrouver un établissement dans Explorer.';

CREATE UNIQUE INDEX IF NOT EXISTS events_venue_discovery_code_uidx
  ON public.events (upper(venue_discovery_code))
  WHERE venue_discovery_code IS NOT NULL
    AND is_professional_venue = TRUE;

-- ─────────────────────────────────────────────────────────────────────────
-- Génération unique LIEU-XXXXXX (alphabet sans caractères ambigus)
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.generate_venue_discovery_code()
RETURNS TEXT
LANGUAGE plpgsql
VOLATILE
SET search_path = public
AS $$
DECLARE
  v_chars CONSTANT TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code TEXT;
  v_attempt INT := 0;
BEGIN
  LOOP
    v_code := 'LIEU-' || (
      SELECT string_agg(
        substr(v_chars, 1 + floor(random() * length(v_chars))::INT, 1),
        ''
      )
      FROM generate_series(1, 6)
    );
    EXIT WHEN NOT EXISTS (
      SELECT 1
      FROM public.events e
      WHERE upper(e.venue_discovery_code) = v_code
    );
    v_attempt := v_attempt + 1;
    IF v_attempt > 64 THEN
      RAISE EXCEPTION 'venue_discovery_code_exhausted';
    END IF;
  END LOOP;
  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.ensure_venue_discovery_code(p_event_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
BEGIN
  SELECT venue_discovery_code INTO v_code
  FROM public.events
  WHERE id = p_event_id
    AND is_professional_venue = TRUE
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF v_code IS NOT NULL AND trim(v_code) <> '' THEN
    RETURN upper(trim(v_code));
  END IF;

  v_code := public.generate_venue_discovery_code();
  UPDATE public.events
  SET venue_discovery_code = v_code
  WHERE id = p_event_id;

  RETURN v_code;
END;
$$;

GRANT EXECUTE ON FUNCTION public.generate_venue_discovery_code() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.ensure_venue_discovery_code(UUID) TO authenticated, service_role;

-- Garde publication — autoriser la seule mise à jour du code LIEU
CREATE OR REPLACE FUNCTION public.guard_professional_venue_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_professional_venue THEN
    IF TG_OP = 'UPDATE'
      AND (to_jsonb(NEW) - 'venue_discovery_code' - 'updated_at')
        = (to_jsonb(OLD) - 'venue_discovery_code' - 'updated_at') THEN
      RETURN NEW;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = NEW.organizer_id AND a.status = 'approved'
    ) THEN
      RAISE EXCEPTION 'professional_venue_requires_approved_application';
    END IF;

    IF (NEW.status = 'published' OR NEW.visibility = 'public')
       AND NOT public.professional_venue_is_publishable(NEW) THEN
      RAISE EXCEPTION 'professional_venue_profile_incomplete_or_unauthorized';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Rétroactif — tous les établissements pro existants
ALTER TABLE public.events DISABLE TRIGGER trg_guard_professional_venue_events;
DO $$
DECLARE
  v_row RECORD;
  v_code TEXT;
BEGIN
  FOR v_row IN
    SELECT id FROM public.events
    WHERE is_professional_venue = TRUE
      AND (venue_discovery_code IS NULL OR trim(venue_discovery_code) = '')
  LOOP
    v_code := public.generate_venue_discovery_code();
    UPDATE public.events
    SET venue_discovery_code = v_code
    WHERE id = v_row.id;
  END LOOP;
END;
$$;
ALTER TABLE public.events ENABLE TRIGGER trg_guard_professional_venue_events;

-- ─────────────────────────────────────────────────────────────────────────
-- create_professional_venue — assigne le code à la création
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.create_professional_venue(
  p_title TEXT,
  p_description TEXT DEFAULT NULL,
  p_location_address TEXT DEFAULT NULL,
  p_cover_url TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_app public.professional_applications;
  v_event_id UUID;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT * INTO v_app FROM public.professional_applications
  WHERE organizer_id = v_uid AND status = 'approved'
  ORDER BY created_at DESC LIMIT 1;

  IF NOT FOUND THEN RAISE EXCEPTION 'no_approved_application'; END IF;
  IF v_app.venue_event_id IS NOT NULL THEN RAISE EXCEPTION 'venue_already_created'; END IF;

  v_event_id := public.create_experience(
    p_title => p_title,
    p_universe => 'vendre'::public.event_universe,
    p_visibility => 'private'::public.event_visibility,
    p_description => p_description,
    p_location => p_location_address,
    p_location_address => p_location_address,
    p_cover_url => p_cover_url
  );

  UPDATE public.events SET is_professional_venue = TRUE WHERE id = v_event_id;
  PERFORM public.ensure_venue_discovery_code(v_event_id);
  UPDATE public.professional_applications SET venue_event_id = v_event_id WHERE id = v_app.id;

  RETURN v_event_id;
END;
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- get_event_by_slug_or_id — résolution UUID / slug / LIEU-XXXXXX
-- ─────────────────────────────────────────────────────────────────────────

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
  v_key TEXT := trim(p_key);
BEGIN
  SELECT * INTO v_event FROM public.events
  WHERE id::TEXT = v_key
     OR slug = v_key
     OR upper(venue_discovery_code) = upper(v_key)
  LIMIT 1;

  IF NOT FOUND THEN RETURN NULL; END IF;

  v_is_staff := v_event.organizer_id = auth.uid()
    OR public.has_event_role(v_event.id, ARRAY['owner', 'organizer', 'staff', 'scanner', 'partner']);

  IF v_is_staff THEN
    SELECT * INTO v_metrics FROM public.event_metrics WHERE event_id = v_event.id;
    RETURN jsonb_build_object(
      'event', to_jsonb(v_event),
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
      'venue_discovery_code', v_event.venue_discovery_code,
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

-- ─────────────────────────────────────────────────────────────────────────
-- get_published_venue — expose venue_discovery_code
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.get_published_venue(UUID);

CREATE FUNCTION public.get_published_venue(p_event_id UUID)
RETURNS TABLE (
  id UUID,
  slug TEXT,
  venue_discovery_code TEXT,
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
    e.venue_discovery_code,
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

-- ─────────────────────────────────────────────────────────────────────────
-- list_published_venues — recherche par code LIEU / slug
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.list_published_venues(
  TEXT, TEXT, TEXT, INTEGER, INTEGER,
  TIMESTAMPTZ, TIMESTAMPTZ, INTEGER, INTEGER, BOOLEAN,
  DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, TEXT
);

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
  venue_discovery_code TEXT,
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
      e.venue_discovery_code,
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
        OR e.slug ILIKE '%' || trim(p_search) || '%'
        OR upper(e.venue_discovery_code) = upper(trim(p_search))
        OR upper(e.venue_discovery_code) ILIKE '%' || upper(trim(p_search)) || '%'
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
    b.venue_discovery_code,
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
  'Explorer — recherche par titre, ville, type, slug et code LIEU-XXXXXX.';
