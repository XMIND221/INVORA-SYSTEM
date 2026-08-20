-- PHASE 3.1 — Agenda personnel INVORA
-- Table user_calendar_events + RLS + indexes + contraintes.
-- DATA ONLY — pas d’UI, service mobile, hooks, rappels, export, navigation.
-- Ne touche pas events / tickets / wallet / payments / notifications / PayTech / scanner.

CREATE TABLE IF NOT EXISTS public.user_calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,

  title TEXT NOT NULL,
  type TEXT NOT NULL,

  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  all_day BOOLEAN NOT NULL DEFAULT FALSE,
  start_date DATE,
  end_date DATE,

  location_name TEXT,
  location_address TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,

  notes TEXT,
  reminder_minutes INTEGER,

  source_type TEXT,
  source_id UUID,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT user_calendar_events_type_check
    CHECK (type IN (
      'appointment',
      'meeting',
      'meetup',
      'personal',
      'reminder',
      'invora_event'
    )),

  CONSTRAINT user_calendar_events_reminder_minutes_check
    CHECK (reminder_minutes IS NULL OR reminder_minutes >= 0),

  CONSTRAINT user_calendar_events_coords_pair_check
    CHECK (
      (location_lat IS NULL AND location_lng IS NULL)
      OR (location_lat IS NOT NULL AND location_lng IS NOT NULL)
    ),

  CONSTRAINT user_calendar_events_lat_range_check
    CHECK (location_lat IS NULL OR (location_lat >= -90 AND location_lat <= 90)),

  CONSTRAINT user_calendar_events_lng_range_check
    CHECK (location_lng IS NULL OR (location_lng >= -180 AND location_lng <= 180)),

  CONSTRAINT user_calendar_events_all_day_shape_check
    CHECK (
      (
        all_day = TRUE
        AND start_date IS NOT NULL
        AND start_at IS NULL
        AND end_at IS NULL
      )
      OR (
        all_day = FALSE
        AND start_at IS NOT NULL
        AND start_date IS NULL
        AND end_date IS NULL
      )
    ),

  CONSTRAINT user_calendar_events_end_at_order_check
    CHECK (end_at IS NULL OR start_at IS NULL OR end_at >= start_at),

  CONSTRAINT user_calendar_events_end_date_order_check
    CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date),

  CONSTRAINT user_calendar_events_source_pair_check
    CHECK (
      (source_type IS NULL AND source_id IS NULL)
      OR (source_type IS NOT NULL AND source_id IS NOT NULL)
    )
);

COMMENT ON TABLE public.user_calendar_events IS
  'Phase 3.1 — agenda personnel visiteur (RDV / réunions / perso / pin INVORA). '
  'All-day = DATE (start_date/end_date), jamais minuit UTC. '
  'Billets INVORA non auto-importés — épinglage explicite plus tard.';

COMMENT ON COLUMN public.user_calendar_events.start_date IS
  'Date calendaire all-day (sans conversion timezone). Obligatoire si all_day.';

COMMENT ON COLUMN public.user_calendar_events.start_at IS
  'Instant TIMESTAMPTZ pour événements horaires. NULL si all_day.';

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_calendar_events_user_start_at
  ON public.user_calendar_events (user_id, start_at);

CREATE INDEX IF NOT EXISTS idx_user_calendar_events_user_start_date
  ON public.user_calendar_events (user_id, start_date);

CREATE INDEX IF NOT EXISTS idx_user_calendar_events_user_source
  ON public.user_calendar_events (user_id, source_type, source_id);

-- Un pin INVORA (ou autre source) par utilisateur — pas de contrainte sur les perso sans source
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_calendar_events_source_unique
  ON public.user_calendar_events (user_id, source_type, source_id)
  WHERE source_type IS NOT NULL AND source_id IS NOT NULL;

-- updated_at — réutilise set_updated_at() existant (20250601000001)
DROP TRIGGER IF EXISTS trg_user_calendar_events_updated_at ON public.user_calendar_events;
CREATE TRIGGER trg_user_calendar_events_updated_at
  BEFORE UPDATE ON public.user_calendar_events
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- RLS
ALTER TABLE public.user_calendar_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_calendar_events_select_own" ON public.user_calendar_events;
CREATE POLICY "user_calendar_events_select_own" ON public.user_calendar_events
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "user_calendar_events_insert_own" ON public.user_calendar_events;
CREATE POLICY "user_calendar_events_insert_own" ON public.user_calendar_events
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "user_calendar_events_update_own" ON public.user_calendar_events;
CREATE POLICY "user_calendar_events_update_own" ON public.user_calendar_events
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "user_calendar_events_delete_own" ON public.user_calendar_events;
CREATE POLICY "user_calendar_events_delete_own" ON public.user_calendar_events
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Pas de GRANT à anon — accès public interdit
REVOKE ALL ON public.user_calendar_events FROM PUBLIC;
REVOKE ALL ON public.user_calendar_events FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_calendar_events TO authenticated;
