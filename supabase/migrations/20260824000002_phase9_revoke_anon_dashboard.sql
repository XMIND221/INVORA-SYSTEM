-- Phase 9 — GRANT minimal : snapshot + update_venue_profile = authenticated uniquement.

REVOKE ALL ON FUNCTION public.get_organizer_dashboard_snapshot() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_organizer_dashboard_snapshot() FROM anon;
GRANT EXECUTE ON FUNCTION public.get_organizer_dashboard_snapshot() TO authenticated;

REVOKE ALL ON FUNCTION public.update_venue_profile(
  UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT[], TEXT, TEXT
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.update_venue_profile(
  UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT[], TEXT, TEXT
) FROM anon;
GRANT EXECUTE ON FUNCTION public.update_venue_profile(
  UUID, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT, TEXT, TEXT[], TEXT, TEXT
) TO authenticated;
