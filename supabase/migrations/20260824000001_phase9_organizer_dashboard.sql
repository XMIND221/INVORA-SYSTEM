-- PHASE 9 — Dashboard organisateur
-- 1) update_venue_profile : écrit les clés vitrine Phase 8 (about, history, gallery, accessibilité, parking)
-- 2) get_organizer_dashboard_snapshot : agrégats du propriétaire connecté (auth.uid())
-- Aucune table nouvelle. Ne touche pas PayTech, checkout, Wallet, scanner, Auth.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) update_venue_profile — mêmes 6 premiers args + champs vitrine (defaults)
-- ─────────────────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.update_venue_profile(UUID, TEXT, TEXT, TEXT, JSONB, TEXT);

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
  p_parking TEXT DEFAULT NULL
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
        'parking', p_parking
      ))
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_venue_profile(
  UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT[], TEXT, TEXT
) TO authenticated;

COMMENT ON FUNCTION public.update_venue_profile IS
  'Phase 9 — profil vitrine établissement. Organisateur du lieu uniquement. '
  'Clés venue_profile publiques. Aucun document candidature, payout, secret.';

-- ─────────────────────────────────────────────────────────────────────────
-- 2) Snapshot dashboard — auth.uid() uniquement, colonnes explicites
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_organizer_dashboard_snapshot()
RETURNS TABLE (
  events_total INTEGER,
  events_draft INTEGER,
  events_published INTEGER,
  events_live INTEGER,
  events_ended INTEGER,
  events_upcoming INTEGER,
  tickets_sold INTEGER,
  tickets_remaining INTEGER,
  offers_active INTEGER,
  venue_event_id UUID,
  venue_title TEXT,
  venue_status TEXT,
  venue_visibility TEXT,
  venue_cover_url TEXT,
  venue_city TEXT,
  venue_establishment_type TEXT,
  venue_is_published BOOLEAN
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid UUID := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  RETURN QUERY
  WITH mine AS (
    SELECT e.id, e.status, e.starts_at, e.is_professional_venue, e.visibility, e.title, e.cover_url
    FROM public.events e
    WHERE e.organizer_id = uid
  ),
  offer_agg AS (
    SELECT
      COALESCE(SUM(tt.sold_count), 0)::INTEGER AS tickets_sold,
      COALESCE(SUM(
        CASE
          WHEN tt.quantity IS NULL THEN 0
          ELSE GREATEST(tt.quantity - tt.sold_count, 0)
        END
      ), 0)::INTEGER AS tickets_remaining,
      COALESCE(SUM(CASE WHEN tt.is_active THEN 1 ELSE 0 END), 0)::INTEGER AS offers_active
    FROM public.ticket_types tt
    JOIN mine m ON m.id = tt.event_id
  ),
  venue AS (
    SELECT
      e.id,
      e.title,
      e.status::TEXT,
      e.visibility::TEXT,
      e.cover_url,
      a.city,
      a.establishment_type::TEXT,
      (e.visibility = 'public' AND e.status IN ('published', 'live')) AS is_published
    FROM public.events e
    JOIN public.professional_applications a
      ON a.organizer_id = e.organizer_id AND a.status = 'approved'
    WHERE e.organizer_id = uid
      AND e.is_professional_venue
    LIMIT 1
  )
  SELECT
    (SELECT COUNT(*)::INTEGER FROM mine),
    (SELECT COUNT(*)::INTEGER FROM mine WHERE status = 'draft'),
    (SELECT COUNT(*)::INTEGER FROM mine WHERE status = 'published'),
    (SELECT COUNT(*)::INTEGER FROM mine WHERE status = 'live'),
    (SELECT COUNT(*)::INTEGER FROM mine WHERE status IN ('ended', 'archived')),
    (SELECT COUNT(*)::INTEGER FROM mine
      WHERE starts_at IS NOT NULL
        AND starts_at > now()
        AND status IN ('scheduled', 'published', 'live')),
    oa.tickets_sold,
    oa.tickets_remaining,
    oa.offers_active,
    v.id,
    v.title,
    v.status,
    v.visibility,
    v.cover_url,
    v.city,
    v.establishment_type,
    v.is_published
  FROM offer_agg oa
  LEFT JOIN venue v ON TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.get_organizer_dashboard_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_organizer_dashboard_snapshot() TO authenticated;

COMMENT ON FUNCTION public.get_organizer_dashboard_snapshot IS
  'Phase 9 — agrégats dashboard organisateur. auth.uid() uniquement. '
  'Pas de tickets bruts, QR, tokens, payout, PayTech, données acheteurs.';
