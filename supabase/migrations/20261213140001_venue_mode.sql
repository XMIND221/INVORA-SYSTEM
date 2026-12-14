-- ─────────────────────────────────────────────────────────────────────────
-- Activité de l'établissement : accueil de visiteurs (offres, passes),
-- organisation d'événements (salles événementielles), ou les deux.
-- Choisie par l'établissement dans sa demande ; NULL = pas encore précisée
-- (l'app déduit alors une valeur provisoire du type d'établissement).
-- ─────────────────────────────────────────────────────────────────────────

ALTER TABLE public.professional_applications
  ADD COLUMN IF NOT EXISTS venue_mode TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'professional_applications_venue_mode_check'
  ) THEN
    ALTER TABLE public.professional_applications
      ADD CONSTRAINT professional_applications_venue_mode_check
      CHECK (venue_mode IS NULL OR venue_mode IN ('visitors', 'events', 'both'));
  END IF;
END $$;

COMMENT ON COLUMN public.professional_applications.venue_mode IS
  'visitors = offres et passes visiteurs ; events = organisation d''événements ; both = les deux.';

-- Le propriétaire du dossier précise ou change son activité.
CREATE OR REPLACE FUNCTION public.set_my_venue_mode(p_mode TEXT)
RETURNS public.professional_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.professional_applications;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Connexion requise' USING ERRCODE = '42501';
  END IF;
  IF p_mode IS NULL OR p_mode NOT IN ('visitors', 'events', 'both') THEN
    RAISE EXCEPTION 'Activité invalide' USING ERRCODE = '22023';
  END IF;

  UPDATE public.professional_applications
     SET venue_mode = p_mode,
         updated_at = now()
   WHERE id = (
     SELECT id FROM public.professional_applications
      WHERE organizer_id = auth.uid()
      ORDER BY created_at DESC
      LIMIT 1
   )
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RAISE EXCEPTION 'Aucun dossier professionnel' USING ERRCODE = 'P0002';
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.set_my_venue_mode(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_my_venue_mode(TEXT) TO authenticated;
