-- PROMPT 2 — Parcours professionnel INVORA
-- Onboarding → vérification → publication de lieu → billets/pass → découverte visiteur.
--
-- Principes (repris des phases précédentes) :
--  * Additif uniquement : aucune colonne/fonction/policy existante n'est retirée ou renommée.
--  * Aucune décision de statut ("validé", "professionnel", "publié") n'est jamais prise côté
--    client : tout passe par ce fichier (RLS + fonctions SECURITY DEFINER + trigger).
--  * Réutilise event_universe/event_visibility/event_status, create_experience(),
--    ticket_types, assert_permission(), organizer_subscriptions tels quels.

-- ─────────────────────────────────────────────────────────────────────────
-- 1) Statuts et type d'établissement
-- ─────────────────────────────────────────────────────────────────────────

DO $$ BEGIN
  CREATE TYPE public.professional_application_status AS ENUM (
    'pending', 'approved', 'rejected', 'suspended'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.establishment_type AS ENUM (
    'musee', 'institution_culturelle', 'galerie', 'parc', 'parc_animalier',
    'parc_attractions', 'exposition', 'site_touristique', 'centre_culturel',
    'salle_espace_loisirs', 'autre'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ─────────────────────────────────────────────────────────────────────────
-- 2) professional_applications — dossier de candidature professionnelle
-- ─────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.professional_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,

  establishment_type public.establishment_type NOT NULL,
  establishment_type_other TEXT,
  establishment_name TEXT NOT NULL,
  establishment_public_name TEXT,
  description TEXT,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Sénégal',
  website TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::JSONB,

  resp_first_name TEXT NOT NULL,
  resp_last_name TEXT NOT NULL,
  resp_function TEXT,
  resp_phone TEXT NOT NULL,
  resp_email TEXT NOT NULL,

  payout_method TEXT CHECK (payout_method IN ('mobile_money', 'bank_transfer', 'other')),
  payout_contact TEXT,

  status public.professional_application_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES public.profiles (id),
  reviewed_at TIMESTAMPTZ,

  venue_event_id UUID REFERENCES public.events (id),

  accepted_terms_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_professional_applications_organizer
  ON public.professional_applications (organizer_id);
CREATE INDEX IF NOT EXISTS idx_professional_applications_status
  ON public.professional_applications (status);

-- set_updated_at() est déjà défini dans 20250601000001_remaining_tables.sql — réutilisé tel quel.
DROP TRIGGER IF EXISTS trg_professional_applications_updated_at ON public.professional_applications;
CREATE TRIGGER trg_professional_applications_updated_at
  BEFORE UPDATE ON public.professional_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.professional_applications ENABLE ROW LEVEL SECURITY;

-- Le demandeur voit uniquement son propre dossier. Aucune policy INSERT/UPDATE
-- directe côté client : tout passe par les fonctions ci-dessous (SECURITY DEFINER),
-- pour empêcher un auto-passage en 'approved'.
CREATE POLICY "professional_applications_select_own" ON public.professional_applications
  FOR SELECT USING (
    organizer_id = auth.uid()
    OR public.user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)
  );

-- ─────────────────────────────────────────────────────────────────────────
-- 3) Colonnes additives sur events (profil de lieu professionnel)
-- ─────────────────────────────────────────────────────────────────────────

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS is_professional_venue BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS venue_profile JSONB NOT NULL DEFAULT '{}'::JSONB;

CREATE INDEX IF NOT EXISTS idx_events_professional_venue
  ON public.events (is_professional_venue) WHERE is_professional_venue;

-- ─────────────────────────────────────────────────────────────────────────
-- 4) Colonnes additives sur ticket_types (distinction billet / pass)
-- ─────────────────────────────────────────────────────────────────────────

ALTER TABLE public.ticket_types
  ADD COLUMN IF NOT EXISTS product_kind TEXT NOT NULL DEFAULT 'billet'
    CHECK (product_kind IN ('billet', 'pass')),
  ADD COLUMN IF NOT EXISTS valid_from TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS valid_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS entries_allowed INTEGER CHECK (entries_allowed IS NULL OR entries_allowed > 0),
  ADD COLUMN IF NOT EXISTS conditions TEXT;

-- ─────────────────────────────────────────────────────────────────────────
-- 5) Garde-fou serveur : is_professional_venue / publication d'un lieu pro
--    S'applique quel que soit le chemin d'écriture (RPC ou update direct
--    client sous events_update_organizer, qui n'a pas de WITH CHECK).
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
    AND EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = p_event.organizer_id AND a.status = 'approved'
    );
$$;

CREATE OR REPLACE FUNCTION public.guard_professional_venue_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_professional_venue THEN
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

DROP TRIGGER IF EXISTS trg_guard_professional_venue_events ON public.events;
CREATE TRIGGER trg_guard_professional_venue_events
  BEFORE INSERT OR UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_professional_venue_events();

-- ─────────────────────────────────────────────────────────────────────────
-- 6) submit_professional_application — créer ou renvoyer une demande.
--    Ne supprime jamais un dossier existant. Un renvoi après refus remet
--    le statut à 'pending' et efface le motif de refus affiché.
-- ─────────────────────────────────────────────────────────────────────────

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
  p_payout_contact TEXT DEFAULT NULL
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
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF p_establishment_name IS NULL OR length(trim(p_establishment_name)) < 2 THEN
    RAISE EXCEPTION 'invalid_establishment_name';
  END IF;
  IF p_establishment_type = 'autre' AND (p_establishment_type_other IS NULL OR length(trim(p_establishment_type_other)) < 2) THEN
    RAISE EXCEPTION 'establishment_type_other_required';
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
    resp_phone, resp_email, payout_method, payout_contact
  ) VALUES (
    v_uid, p_establishment_type, p_establishment_type_other, p_establishment_name,
    p_establishment_public_name, p_description, p_phone, p_email, p_address, p_city, p_country,
    p_website, coalesce(p_social_links, '{}'::JSONB), p_resp_first_name, p_resp_last_name, p_resp_function,
    p_resp_phone, p_resp_email, p_payout_method, p_payout_contact
  )
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_professional_application(
  public.establishment_type, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT,
  TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT
) TO authenticated;

-- get_my_professional_application / list_professional_applications_admin — évite
-- toute lecture directe de la table depuis le client (le typage Supabase généré
-- côté web n'a pas connaissance des tables ajoutées hors codegen ; on passe donc
-- par des RPC, comme le reste du moteur financier de ce projet).
CREATE OR REPLACE FUNCTION public.get_my_professional_application()
RETURNS public.professional_applications
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM public.professional_applications
  WHERE organizer_id = auth.uid()
  ORDER BY created_at DESC
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_my_professional_application() TO authenticated;

CREATE OR REPLACE FUNCTION public.list_professional_applications_admin(p_status TEXT DEFAULT NULL)
RETURNS SETOF public.professional_applications
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_permission('admin.global');
  RETURN QUERY
    SELECT * FROM public.professional_applications
    WHERE p_status IS NULL OR status = p_status::public.professional_application_status
    ORDER BY created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_professional_applications_admin(TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 7) review_professional_application — décision admin uniquement.
--    Réutilise assert_permission('admin.global') (moteur de rôles existant).
--    À l'approbation : provisionne l'abonnement Starter si aucun plan actif
--    n'existe déjà (jamais de plan gratuit professionnel).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.review_professional_application(
  p_application_id UUID,
  p_decision TEXT,
  p_rejection_reason TEXT DEFAULT NULL
)
RETURNS public.professional_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.professional_applications;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_decision NOT IN ('approved', 'rejected', 'suspended', 'pending') THEN
    RAISE EXCEPTION 'invalid_decision';
  END IF;
  IF p_decision = 'rejected' AND (p_rejection_reason IS NULL OR length(trim(p_rejection_reason)) < 3) THEN
    RAISE EXCEPTION 'rejection_reason_required';
  END IF;

  UPDATE public.professional_applications SET
    status = p_decision::public.professional_application_status,
    rejection_reason = CASE WHEN p_decision = 'rejected' THEN p_rejection_reason ELSE NULL END,
    reviewed_by = auth.uid(),
    reviewed_at = NOW()
  WHERE id = p_application_id
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'application_not_found'; END IF;

  IF p_decision = 'approved' THEN
    INSERT INTO public.organizer_subscriptions (organizer_id, plan_code, status)
    VALUES (v_row.organizer_id, 'starter', 'active')
    ON CONFLICT (organizer_id) DO NOTHING;
  END IF;

  IF p_decision = 'suspended' THEN
    UPDATE public.events
    SET visibility = 'private', status = 'draft'
    WHERE is_professional_venue AND organizer_id = v_row.organizer_id AND visibility = 'public';
  END IF;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.review_professional_application(UUID, TEXT, TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 8) create_professional_venue — enveloppe create_experience() pour un
--    dossier approuvé. Un seul lieu principal par dossier pour l'instant.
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
  UPDATE public.professional_applications SET venue_event_id = v_event_id WHERE id = v_app.id;

  RETURN v_event_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_professional_venue(TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 9) update_venue_profile — champs publics du profil (hors titre/description
--    déjà couverts par l'édition d'événement standard, réutilisée telle quelle).
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.update_venue_profile(
  p_event_id UUID,
  p_contact_phone TEXT DEFAULT NULL,
  p_contact_email TEXT DEFAULT NULL,
  p_website TEXT DEFAULT NULL,
  p_social_links JSONB DEFAULT NULL,
  p_opening_hours TEXT DEFAULT NULL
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

  UPDATE public.events SET
    venue_profile = venue_profile
      || jsonb_strip_nulls(jsonb_build_object(
        'contactPhone', p_contact_phone,
        'contactEmail', p_contact_email,
        'website', p_website,
        'socialLinks', p_social_links,
        'openingHours', p_opening_hours
      ))
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_venue_profile(UUID, TEXT, TEXT, TEXT, JSONB, TEXT) TO authenticated;

-- update_venue_basics — titre/description/adresse/couverture. Champs déjà
-- éditables par tout organisateur via events_update_organizer, mais exposés
-- ici comme chemin unique et auditable pour un lieu professionnel.
CREATE OR REPLACE FUNCTION public.update_venue_basics(
  p_event_id UUID,
  p_title TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_location_address TEXT DEFAULT NULL,
  p_cover_url TEXT DEFAULT NULL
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

  UPDATE public.events SET
    title = COALESCE(NULLIF(trim(p_title), ''), title),
    description = COALESCE(p_description, description),
    location_address = COALESCE(NULLIF(trim(p_location_address), ''), location_address),
    location = COALESCE(NULLIF(trim(p_location_address), ''), location),
    cover_url = COALESCE(p_cover_url, cover_url)
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;

  PERFORM public.log_event_audit('professional_venue_basics_updated', p_event_id, '{}'::JSONB);
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_venue_basics(UUID, TEXT, TEXT, TEXT, TEXT) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 10) publish_professional_venue / unpublish_professional_venue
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

  UPDATE public.events
  SET visibility = 'public', status = 'published', published_at = COALESCE(published_at, NOW())
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;

  PERFORM public.log_event_audit('professional_venue_published', p_event_id, '{}'::JSONB);
  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.unpublish_professional_venue(p_event_id UUID)
RETURNS public.events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.events;
BEGIN
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  UPDATE public.events
  SET visibility = 'private', status = 'draft'
  WHERE id = p_event_id AND is_professional_venue
  RETURNING * INTO v_row;

  IF NOT FOUND THEN RAISE EXCEPTION 'not_a_professional_venue'; END IF;

  PERFORM public.log_event_audit('professional_venue_unpublished', p_event_id, '{}'::JSONB);
  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.publish_professional_venue(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unpublish_professional_venue(UUID) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 11) get_professional_venue_checklist — statut ✓/✗ par champ pour l'UI.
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
    'applicationApproved', EXISTS (
      SELECT 1 FROM public.professional_applications a
      WHERE a.organizer_id = e.organizer_id AND a.status = 'approved'
    ),
    'isPublishable', public.professional_venue_is_publishable(e)
  )
  FROM public.events e
  WHERE e.id = p_event_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_professional_venue_checklist(UUID) TO authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- 12) list_public_ticket_types — même signature, ajoute productKind/valid*/
--     entriesAllowed/conditions pour distinguer billet vs pass côté visiteur.
-- ─────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.list_public_ticket_types(p_event_key TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_id UUID;
  v_status public.ticketing_status;
BEGIN
  SELECT e.id, e.ticketing_status INTO v_event_id, v_status
  FROM public.events e
  WHERE (e.id::TEXT = p_event_key OR e.slug = p_event_key)
    AND e.universe = 'vendre'
  LIMIT 1;

  IF v_event_id IS NULL THEN
    RETURN jsonb_build_object('eventId', NULL, 'ticketingStatus', 'draft', 'types', '[]'::JSONB);
  END IF;

  RETURN jsonb_build_object(
    'eventId', v_event_id,
    'ticketingStatus', COALESCE(v_status::TEXT, 'draft'),
    'types', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', tt.id,
        'eventId', tt.event_id,
        'code', tt.code,
        'name', tt.name,
        'description', tt.description,
        'priceFcfa', tt.price_cents,
        'commissionFcfa', tt.commission_fcfa,
        'organizerNetFcfa', tt.organizer_net_fcfa,
        'quantity', tt.quantity,
        'soldCount', tt.sold_count,
        'isActive', tt.is_active,
        'ticketingStatus', tt.ticketing_status,
        'productKind', tt.product_kind,
        'validFrom', tt.valid_from,
        'validUntil', tt.valid_until,
        'entriesAllowed', tt.entries_allowed,
        'conditions', tt.conditions
      ) ORDER BY tt.price_cents)
      FROM public.ticket_types tt
      WHERE tt.event_id = v_event_id AND tt.is_active = TRUE
    ), '[]'::JSONB)
  );
END;
$$;

COMMENT ON TABLE public.professional_applications IS
  'Prompt 2 — dossier de candidature professionnelle (musée, galerie, parc...). Statut jamais décidé côté client.';
COMMENT ON FUNCTION public.guard_professional_venue_events IS
  'Prompt 2 — empêche tout event marqué is_professional_venue d''être créé ou publié sans dossier professional_applications approuvé, quel que soit le chemin d''écriture.';
