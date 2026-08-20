-- PHASE 5 hotfix — autoriser plusieurs scans validés pour un même pass multi-entrées
--
-- Constat terrain : idx_scans_unique_valid_access (event_id, access_id) WHERE result='valid'
-- empêchait le 2e passage valide d'un pass max_entries>1, alors que validate_pass
-- consomme correctement entry_count jusqu'à max_entries.
--
-- L'anti double-entrée est désormais porté par universal_passes.entry_count/max_entries
-- (et le refus displayStatus=USED), pas par cet index unique.

DROP INDEX IF EXISTS public.idx_scans_unique_valid_access;

-- Index non unique pour les requêtes / historique par accès
CREATE INDEX IF NOT EXISTS idx_scans_event_access_valid
  ON public.scans (event_id, access_id)
  WHERE result = 'valid' AND access_id IS NOT NULL;

COMMENT ON INDEX public.idx_scans_event_access_valid IS
  'Phase 5 — remplace l''ancien unique idx_scans_unique_valid_access pour permettre multi-entrées.';
