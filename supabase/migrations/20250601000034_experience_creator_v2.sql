-- PHASE 34 — Experience Creator V2
-- Fix définitif create_experience (signature unique, pas d'overload ambigu)
-- Localisation GPS + types d'accès structurés

-- ─── Colonnes events (idempotent) ───
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS creative_category TEXT,
  ADD COLUMN IF NOT EXISTS selected_variant_id UUID,
  ADD COLUMN IF NOT EXISTS creative_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS creative_kit_ready BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS creative_generated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS location_lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_lng DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_place_id TEXT,
  ADD COLUMN IF NOT EXISTS location_address TEXT,
  ADD COLUMN IF NOT EXISTS selected_variant_name TEXT,
  ADD COLUMN IF NOT EXISTS access_types_config JSONB NOT NULL DEFAULT '{}'::JSONB,
  ADD COLUMN IF NOT EXISTS design_preview JSONB;

-- ─── Supprimer TOUTES les surcharges create_experience (cause PGRST202) ───
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'create_experience'
  LOOP
    EXECUTE format('DROP FUNCTION IF EXISTS public.create_experience(%s)', r.args);
  END LOOP;
END $$;

-- ─── Seed types d'accès depuis config JSONB ───
CREATE OR REPLACE FUNCTION public.seed_event_access_types(
  p_event_id UUID,
  p_config JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_group TEXT;
  v_groups TEXT[] := ARRAY['guest', 'team'];
BEGIN
  IF p_config IS NULL OR p_config = '{}'::JSONB THEN RETURN; END IF;

  DELETE FROM public.access_types WHERE event_id = p_event_id;

  FOREACH v_group IN ARRAY v_groups
  LOOP
    FOR v_item IN SELECT * FROM jsonb_array_elements(coalesce(p_config->v_group, '[]'::JSONB))
    LOOP
      IF coalesce((v_item->>'enabled')::BOOLEAN, TRUE) = FALSE THEN CONTINUE; END IF;
      INSERT INTO public.access_types (event_id, code, label, description)
      VALUES (
        p_event_id,
        lower(trim(v_item->>'code')),
        coalesce(v_item->>'label', initcap(v_item->>'code')),
        v_item->>'group'
      )
      ON CONFLICT (event_id, code) DO UPDATE SET label = EXCLUDED.label;
    END LOOP;
  END LOOP;
END;
$$;

-- ─── Signature canonique unique (14 paramètres) ───
CREATE OR REPLACE FUNCTION public.create_experience(
  p_title TEXT,
  p_universe public.event_universe,
  p_visibility public.event_visibility,
  p_description TEXT DEFAULT NULL,
  p_location TEXT DEFAULT NULL,
  p_starts_at TIMESTAMPTZ DEFAULT NULL,
  p_ends_at TIMESTAMPTZ DEFAULT NULL,
  p_cover_url TEXT DEFAULT NULL,
  p_capacity INTEGER DEFAULT NULL,
  p_creative_category TEXT DEFAULT NULL,
  p_location_lat DOUBLE PRECISION DEFAULT NULL,
  p_location_lng DOUBLE PRECISION DEFAULT NULL,
  p_location_place_id TEXT DEFAULT NULL,
  p_location_address TEXT DEFAULT NULL,
  p_selected_variant TEXT DEFAULT NULL,
  p_access_types JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_slug TEXT;
  v_uid UUID := auth.uid();
  v_loc TEXT;
  v_cat TEXT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF p_title IS NULL OR length(trim(p_title)) < 2 THEN RAISE EXCEPTION 'invalid_title'; END IF;

  v_cat := lower(trim(coalesce(p_creative_category, '')));
  IF v_cat = '' AND p_description ~ '^\[([^\]]+)\]' THEN
    v_cat := lower(regexp_replace(substring(p_description from '^\[([^\]]+)\]'), '[^a-zA-Z0-9]+', '_', 'g'));
  END IF;

  v_loc := coalesce(nullif(trim(p_location_address), ''), nullif(trim(p_location), ''));

  v_slug := lower(regexp_replace(trim(p_title), '[^a-zA-Z0-9]+', '-', 'g'))
    || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);

  INSERT INTO public.events (
    slug, title, description, universe, visibility, status,
    organizer_id, starts_at, ends_at, location, cover_url, capacity,
    creative_category, location_lat, location_lng, location_place_id,
    location_address, selected_variant_name, access_types_config
  ) VALUES (
    v_slug, trim(p_title), p_description, p_universe, p_visibility, 'draft',
    v_uid, p_starts_at, p_ends_at, v_loc, p_cover_url, p_capacity,
    nullif(v_cat, ''), p_location_lat, p_location_lng, p_location_place_id,
    p_location_address, p_selected_variant,
    coalesce(p_access_types, '{}'::JSONB)
  )
  RETURNING id INTO v_id;

  INSERT INTO public.event_metrics (event_id) VALUES (v_id) ON CONFLICT DO NOTHING;
  INSERT INTO public.event_roles (event_id, user_id, role) VALUES (v_id, v_uid, 'owner')
  ON CONFLICT DO NOTHING;

  PERFORM public.seed_event_access_types(v_id, p_access_types);

  PERFORM public.log_event_audit('experience_created', v_id, jsonb_build_object(
    'universe', p_universe,
    'creative_category', v_cat,
    'selected_variant', p_selected_variant
  ));

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_experience(
  TEXT, public.event_universe, public.event_visibility,
  TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, INTEGER,
  TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, TEXT, TEXT, JSONB
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.create_experience(
  TEXT, public.event_universe, public.event_visibility,
  TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, INTEGER,
  TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, TEXT, TEXT, JSONB
) TO authenticated;

GRANT EXECUTE ON FUNCTION public.seed_event_access_types(UUID, JSONB) TO authenticated;

COMMENT ON FUNCTION public.create_experience IS
  'Phase 34 — signature canonique: title, universe, visibility, description, location, starts_at, ends_at, cover_url, capacity, creative_category, location_lat, location_lng, location_place_id, location_address, selected_variant, access_types';

-- ─── publish : auto-sélection variante choisie au wizard ───
CREATE OR REPLACE FUNCTION public.publish_experience(p_event_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result JSONB;
  v_variant_id UUID;
  v_name TEXT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  UPDATE public.events
  SET status = 'published', published_at = COALESCE(published_at, NOW()), updated_at = NOW()
  WHERE id = p_event_id AND status IN ('draft', 'scheduled');

  IF NOT FOUND THEN RAISE EXCEPTION 'invalid_status_transition'; END IF;

  PERFORM public.log_event_audit('experience_published', p_event_id, '{}'::JSONB);

  BEGIN
    v_result := public.generate_creative_variants(p_event_id);
    SELECT selected_variant_name INTO v_name FROM public.events WHERE id = p_event_id;
    IF v_name IS NOT NULL AND length(trim(v_name)) > 0 THEN
      SELECT id INTO v_variant_id FROM public.creative_variants
      WHERE event_id = p_event_id AND name = v_name LIMIT 1;
      IF v_variant_id IS NOT NULL THEN
        PERFORM public.select_creative_variant(p_event_id, v_variant_id);
      END IF;
    END IF;
    PERFORM public.log_event_audit('creative_variants_generated', p_event_id, v_result);
  EXCEPTION WHEN OTHERS THEN
    UPDATE public.events SET creative_status = 'failed' WHERE id = p_event_id;
    PERFORM public.log_event_audit('creative_generation_failed', p_event_id,
      jsonb_build_object('error', SQLERRM));
  END;

  RETURN p_event_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.publish_experience(UUID) TO authenticated;
