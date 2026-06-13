-- Fix RPC create_experience / duplicate_experience : gen_random_bytes unavailable (42883)
-- Supabase : utiliser gen_random_uuid() (pgcrypto / PG natif) pour les suffixes de slug.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION public.create_experience(
  p_title TEXT,
  p_universe public.event_universe,
  p_visibility public.event_visibility,
  p_description TEXT DEFAULT NULL,
  p_location TEXT DEFAULT NULL,
  p_starts_at TIMESTAMPTZ DEFAULT NULL,
  p_ends_at TIMESTAMPTZ DEFAULT NULL,
  p_cover_url TEXT DEFAULT NULL,
  p_capacity INTEGER DEFAULT NULL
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
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF p_title IS NULL OR length(trim(p_title)) < 2 THEN RAISE EXCEPTION 'invalid_title'; END IF;

  v_slug := lower(regexp_replace(trim(p_title), '[^a-zA-Z0-9]+', '-', 'g'))
    || '-'
    || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);

  INSERT INTO public.events (
    slug, title, description, universe, visibility, status,
    organizer_id, starts_at, ends_at, location, cover_url, capacity
  ) VALUES (
    v_slug, trim(p_title), p_description, p_universe, p_visibility, 'draft',
    v_uid, p_starts_at, p_ends_at, p_location, p_cover_url, p_capacity
  )
  RETURNING id INTO v_id;

  INSERT INTO public.event_metrics (event_id) VALUES (v_id) ON CONFLICT DO NOTHING;
  INSERT INTO public.event_roles (event_id, user_id, role) VALUES (v_id, v_uid, 'owner')
  ON CONFLICT DO NOTHING;

  PERFORM public.log_event_audit('experience_created', v_id, jsonb_build_object('universe', p_universe));

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.duplicate_experience(p_event_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_src public.events%ROWTYPE;
  v_new_id UUID;
  v_slug TEXT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  SELECT * INTO v_src FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  v_slug := v_src.slug || '-copy-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  INSERT INTO public.events (
    slug, title, description, universe, visibility, status,
    organizer_id, starts_at, ends_at, location, cover_url, capacity
  ) VALUES (
    v_slug, v_src.title || ' (copie)', v_src.description, v_src.universe, v_src.visibility, 'draft',
    auth.uid(), v_src.starts_at, v_src.ends_at, v_src.location, v_src.cover_url, v_src.capacity
  )
  RETURNING id INTO v_new_id;

  INSERT INTO public.event_metrics (event_id) VALUES (v_new_id);
  INSERT INTO public.event_roles (event_id, user_id, role) VALUES (v_new_id, auth.uid(), 'owner');

  PERFORM public.log_event_audit('experience_duplicated', v_new_id, jsonb_build_object('source_id', p_event_id));

  RETURN v_new_id;
END;
$$;
