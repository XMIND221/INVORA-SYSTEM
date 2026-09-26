-- Logo public du lieu (pas un enum). PayTech inchangé.

ALTER TABLE public.professional_applications
  ADD COLUMN IF NOT EXISTS logo_url TEXT;

COMMENT ON COLUMN public.professional_applications.logo_url IS
  'URL publique du logo établissement (affiche, passe, vitrine).';

DROP FUNCTION IF EXISTS public.submit_professional_application(
  public.establishment_type, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT,
  TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT
);

CREATE OR REPLACE FUNCTION public.submit_professional_application(
  p_establishment_type public.establishment_type,
  p_establishment_name TEXT,
  p_phone TEXT,
  p_email TEXT,
  p_address TEXT,
  p_city TEXT,
  p_resp_first_name TEXT,
  p_resp_last_name TEXT,
  p_resp_phone TEXT,
  p_resp_email TEXT,
  p_establishment_type_other TEXT DEFAULT NULL,
  p_establishment_public_name TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_country TEXT DEFAULT 'Sénégal',
  p_website TEXT DEFAULT NULL,
  p_social_links JSONB DEFAULT '{}'::JSONB,
  p_resp_function TEXT DEFAULT NULL,
  p_payout_method TEXT DEFAULT NULL,
  p_payout_contact TEXT DEFAULT NULL,
  p_logo_url TEXT DEFAULT NULL
)
RETURNS public.professional_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_row public.professional_applications;
  v_existing_id UUID;
  v_existing_status public.professional_application_status;
  v_logo TEXT := nullif(trim(p_logo_url), '');
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF p_establishment_name IS NULL OR length(trim(p_establishment_name)) < 2 THEN
    RAISE EXCEPTION 'invalid_establishment_name';
  END IF;
  IF p_establishment_type = 'autre' AND (p_establishment_type_other IS NULL OR length(trim(p_establishment_type_other)) < 2) THEN
    RAISE EXCEPTION 'establishment_type_other_required';
  END IF;
  IF v_logo IS NULL OR (
    v_logo NOT ILIKE 'https://%' AND v_logo NOT ILIKE 'http://%'
  ) THEN
    RAISE EXCEPTION 'logo_required';
  END IF;

  SELECT id, status INTO v_existing_id, v_existing_status
  FROM public.professional_applications
  WHERE organizer_id = v_uid
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_existing_id IS NOT NULL AND v_existing_status = 'approved' THEN
    RAISE EXCEPTION 'application_already_approved';
  END IF;

  IF v_existing_id IS NOT NULL AND v_existing_status IN ('pending', 'rejected') THEN
    UPDATE public.professional_applications SET
      establishment_type = p_establishment_type,
      establishment_type_other = p_establishment_type_other,
      establishment_name = p_establishment_name,
      establishment_public_name = p_establishment_public_name,
      description = p_description,
      phone = p_phone,
      email = p_email,
      address = p_address,
      city = p_city,
      country = p_country,
      website = p_website,
      social_links = coalesce(p_social_links, '{}'::JSONB),
      resp_first_name = p_resp_first_name,
      resp_last_name = p_resp_last_name,
      resp_function = p_resp_function,
      resp_phone = p_resp_phone,
      resp_email = p_resp_email,
      payout_method = p_payout_method,
      payout_contact = p_payout_contact,
      logo_url = v_logo,
      status = 'pending',
      rejection_reason = NULL,
      reviewed_by = NULL,
      reviewed_at = NULL
    WHERE id = v_existing_id
    RETURNING * INTO v_row;
    RETURN v_row;
  END IF;

  INSERT INTO public.professional_applications (
    organizer_id, establishment_type, establishment_type_other, establishment_name,
    establishment_public_name, description, phone, email, address, city, country,
    website, social_links, resp_first_name, resp_last_name, resp_function,
    resp_phone, resp_email, payout_method, payout_contact, logo_url
  ) VALUES (
    v_uid, p_establishment_type, p_establishment_type_other, p_establishment_name,
    p_establishment_public_name, p_description, p_phone, p_email, p_address, p_city, p_country,
    p_website, coalesce(p_social_links, '{}'::JSONB), p_resp_first_name, p_resp_last_name, p_resp_function,
    p_resp_phone, p_resp_email, p_payout_method, p_payout_contact, v_logo
  )
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_professional_application(
  public.establishment_type, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT,
  TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT
) TO authenticated;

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
  logo_url TEXT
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
    nullif(trim(a.logo_url), '') AS logo_url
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
