-- Permet aux organisateurs de regénérer les 10 Style Kits sur un événement existant

CREATE OR REPLACE FUNCTION public.refresh_creative_variants(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN public.generate_creative_variants(p_event_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.refresh_creative_variants(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_creative_variants(UUID) TO service_role;
