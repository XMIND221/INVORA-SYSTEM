-- Plan de salle INVORA — configuration JSON (PlannerConfig) par événement.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS seating_config JSONB;

COMMENT ON COLUMN public.events.seating_config IS
  'INVORA plan de salle — PlannerConfig JSON (disposition, invités, zones).';
