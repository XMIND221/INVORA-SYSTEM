-- Phase 2 Favoris — table minimale user → events (lieux pro = events.is_professional_venue)
-- Ne touche pas PayTech, checkout, wallet, scanner, localisation Phase 1.

CREATE TABLE IF NOT EXISTS public.user_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_favorites_user_event_unique UNIQUE (user_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_user_favorites_user_created
  ON public.user_favorites (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_favorites_event
  ON public.user_favorites (event_id);

ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_favorites_select_own" ON public.user_favorites;
CREATE POLICY "user_favorites_select_own" ON public.user_favorites
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "user_favorites_insert_own" ON public.user_favorites;
CREATE POLICY "user_favorites_insert_own" ON public.user_favorites
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "user_favorites_delete_own" ON public.user_favorites;
CREATE POLICY "user_favorites_delete_own" ON public.user_favorites
  FOR DELETE USING (user_id = auth.uid());

GRANT SELECT, INSERT, DELETE ON public.user_favorites TO authenticated;

COMMENT ON TABLE public.user_favorites IS
  'Phase 2 — favoris visiteur (établissements / événements via events.id).';

-- Liste enrichie des favoris de l'utilisateur connecté (une seule requête).
CREATE OR REPLACE FUNCTION public.list_my_favorites()
RETURNS TABLE (
  id UUID,
  event_id UUID,
  created_at TIMESTAMPTZ,
  is_professional_venue BOOLEAN,
  title TEXT,
  cover_url TEXT,
  location_address TEXT,
  city TEXT,
  starts_at TIMESTAMPTZ,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  status TEXT,
  visibility TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  RETURN QUERY
  SELECT
    f.id,
    f.event_id,
    f.created_at,
    COALESCE(e.is_professional_venue, false),
    e.title,
    e.cover_url,
    e.location_address,
    a.city,
    e.starts_at,
    e.location_lat,
    e.location_lng,
    e.status::TEXT,
    e.visibility::TEXT
  FROM public.user_favorites f
  JOIN public.events e ON e.id = f.event_id
  LEFT JOIN public.professional_applications a
    ON a.organizer_id = e.organizer_id AND a.status = 'approved'
  WHERE f.user_id = auth.uid()
  ORDER BY f.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.list_my_favorites() TO authenticated;

COMMENT ON FUNCTION public.list_my_favorites IS
  'Phase 2 — favoris enrichis de l’utilisateur courant uniquement.';
