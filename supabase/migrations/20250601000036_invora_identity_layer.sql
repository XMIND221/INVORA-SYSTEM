-- PHASE 4A — INVORA Identity Layer
-- Universal profile · INVORA ID · public profile · passport foundation

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS invora_id TEXT,
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS public_name TEXT,
  ADD COLUMN IF NOT EXISTS public_bio TEXT,
  ADD COLUMN IF NOT EXISTS public_avatar TEXT,
  ADD COLUMN IF NOT EXISTS public_city TEXT,
  ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_invora_id ON public.profiles (invora_id) WHERE invora_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_slug ON public.profiles (slug) WHERE slug IS NOT NULL;

-- ─── Helpers ───────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.generate_invora_id()
RETURNS TEXT
LANGUAGE plpgsql
VOLATILE
AS $$
DECLARE
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code TEXT;
  v_i INTEGER;
  v_attempt INTEGER := 0;
BEGIN
  LOOP
    v_code := 'INV-';
    FOR v_i IN 1..8 LOOP
      v_code := v_code || substr(v_chars, 1 + floor(random() * length(v_chars))::INTEGER, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE invora_id = v_code);
    v_attempt := v_attempt + 1;
    IF v_attempt > 50 THEN
      RAISE EXCEPTION 'Unable to generate unique INVORA ID';
    END IF;
  END LOOP;
  RETURN v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.slugify_profile_text(p_input TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT NULLIF(
    trim(both '-' FROM regexp_replace(
      lower(regexp_replace(coalesce(trim(p_input), ''), '[^a-zA-Z0-9]+', '-', 'g')),
      '-{2,}', '-', 'g'
    )),
    ''
  );
$$;

CREATE OR REPLACE FUNCTION public.generate_profile_slug(p_user_id UUID, p_base_name TEXT)
RETURNS TEXT
LANGUAGE plpgsql
VOLATILE
AS $$
DECLARE
  v_base TEXT;
  v_slug TEXT;
  v_suffix TEXT;
  v_attempt INTEGER := 0;
BEGIN
  v_base := public.slugify_profile_text(p_base_name);
  IF v_base IS NULL OR length(v_base) < 2 THEN
    v_base := 'membre';
  END IF;
  v_suffix := lower(substr(replace(p_user_id::TEXT, '-', ''), 1, 6));
  v_slug := v_base || '-' || v_suffix;
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE slug = v_slug AND id <> p_user_id) LOOP
    v_attempt := v_attempt + 1;
    v_slug := v_base || '-' || v_suffix || '-' || v_attempt::TEXT;
    IF v_attempt > 100 THEN
      v_slug := 'inv-' || lower(substr(replace(p_user_id::TEXT, '-', ''), 1, 12));
      EXIT;
    END IF;
  END LOOP;
  RETURN v_slug;
END;
$$;

CREATE OR REPLACE FUNCTION public.build_invora_profile_qr(p_slug TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 'invora://profile/' || p_slug;
$$;

CREATE OR REPLACE FUNCTION public.compute_passport_totals(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_participated INTEGER := 0;
  v_created INTEGER := 0;
  v_staff INTEGER := 0;
  v_partner INTEGER := 0;
BEGIN
  SELECT COUNT(DISTINCT w.event_id)::INTEGER INTO v_participated
  FROM public.wallet_access_unified w
  WHERE w.user_id = p_user_id;

  SELECT COUNT(*)::INTEGER INTO v_created
  FROM public.events e
  WHERE e.organizer_id = p_user_id
    AND e.status NOT IN ('archived');

  SELECT COUNT(DISTINCT tm.event_id)::INTEGER INTO v_staff
  FROM public.team_members tm
  JOIN public.event_staff es ON es.id = tm.staff_id
  WHERE es.user_id = p_user_id
    AND tm.member_status IN ('active', 'on_break', 'invited');

  SELECT COUNT(DISTINCT pc.event_id)::INTEGER INTO v_partner
  FROM public.partners p
  JOIN public.partner_campaigns pc ON pc.partner_id = p.id
  WHERE p.user_id = p_user_id
    AND pc.is_active = TRUE;

  RETURN jsonb_build_object(
    'eventsParticipated', coalesce(v_participated, 0),
    'eventsCreated', coalesce(v_created, 0),
    'eventsStaff', coalesce(v_staff, 0),
    'eventsPartner', coalesce(v_partner, 0)
  );
END;
$$;

-- ─── ensure_invora_id ──────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.ensure_invora_id(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_slug TEXT;
  v_changed BOOLEAN := FALSE;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF auth.uid() IS NOT NULL AND auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  IF v_profile.invora_id IS NULL THEN
    v_profile.invora_id := public.generate_invora_id();
    v_changed := TRUE;
  END IF;

  IF v_profile.slug IS NULL THEN
    v_slug := public.generate_profile_slug(
      p_user_id,
      coalesce(v_profile.public_name, v_profile.full_name, split_part(v_profile.email, '@', 1))
    );
    v_profile.slug := v_slug;
    v_changed := TRUE;
  END IF;

  IF v_profile.public_name IS NULL AND v_profile.full_name IS NOT NULL THEN
    v_profile.public_name := v_profile.full_name;
    v_changed := TRUE;
  END IF;

  IF v_profile.public_avatar IS NULL AND v_profile.avatar_url IS NOT NULL THEN
    v_profile.public_avatar := v_profile.avatar_url;
    v_changed := TRUE;
  END IF;

  IF v_changed THEN
    UPDATE public.profiles SET
      invora_id = v_profile.invora_id,
      slug = v_profile.slug,
      public_name = v_profile.public_name,
      public_avatar = v_profile.public_avatar,
      updated_at = NOW()
    WHERE id = p_user_id;
  END IF;

  RETURN jsonb_build_object(
    'invoraId', v_profile.invora_id,
    'slug', v_profile.slug,
    'qrPayload', public.build_invora_profile_qr(v_profile.slug)
  );
END;
$$;

-- ─── get_universal_profile ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_universal_profile(p_user_id UUID DEFAULT auth.uid())
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_roles JSONB;
  v_passport JSONB;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  IF auth.uid() IS NOT NULL AND auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  PERFORM public.ensure_invora_id(p_user_id);

  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object('role', ur.role, 'source', ur.source) ORDER BY ur.role), '[]'::JSONB)
  INTO v_roles
  FROM public.user_roles ur
  WHERE ur.user_id = p_user_id AND ur.is_active = TRUE;

  v_passport := public.compute_passport_totals(p_user_id);

  RETURN jsonb_build_object(
    'userId', v_profile.id,
    'invoraId', v_profile.invora_id,
    'slug', v_profile.slug,
    'qrPayload', public.build_invora_profile_qr(v_profile.slug),
    'profileUrl', '/public/profile/' || v_profile.slug,
    'publicName', v_profile.public_name,
    'publicBio', v_profile.public_bio,
    'publicAvatar', v_profile.public_avatar,
    'publicCity', v_profile.public_city,
    'isPublic', v_profile.is_public,
    'fullName', v_profile.full_name,
    'avatarUrl', v_profile.avatar_url,
    'primaryRole', v_profile.primary_role,
    'activeRole', v_profile.active_role,
    'roles', v_roles,
    'passport', v_passport
  );
END;
$$;

-- ─── get_public_profile_by_slug ────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.get_public_profile_by_slug(p_slug TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_passport JSONB;
BEGIN
  SELECT * INTO v_profile
  FROM public.profiles
  WHERE slug = lower(trim(p_slug))
    AND is_public = TRUE;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  v_passport := public.compute_passport_totals(v_profile.id);

  RETURN jsonb_build_object(
    'invoraId', v_profile.invora_id,
    'slug', v_profile.slug,
    'publicName', v_profile.public_name,
    'publicBio', v_profile.public_bio,
    'publicAvatar', v_profile.public_avatar,
    'publicCity', v_profile.public_city,
    'qrPayload', public.build_invora_profile_qr(v_profile.slug),
    'profileUrl', '/public/profile/' || v_profile.slug,
    'stats', jsonb_build_object(
      'eventsParticipated', (v_passport ->> 'eventsParticipated')::INTEGER,
      'eventsCreated', (v_passport ->> 'eventsCreated')::INTEGER,
      'eventsStaff', (v_passport ->> 'eventsStaff')::INTEGER,
      'eventsPartner', (v_passport ->> 'eventsPartner')::INTEGER
    )
  );
END;
$$;

-- ─── update_public_profile ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.update_public_profile(
  p_public_name TEXT DEFAULT NULL,
  p_public_bio TEXT DEFAULT NULL,
  p_public_avatar TEXT DEFAULT NULL,
  p_public_city TEXT DEFAULT NULL,
  p_is_public BOOLEAN DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_profile public.profiles%ROWTYPE;
  v_new_slug TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  PERFORM public.ensure_invora_id(v_user_id);

  UPDATE public.profiles SET
    public_name = coalesce(nullif(trim(p_public_name), ''), public_name),
    public_bio = CASE WHEN p_public_bio IS NOT NULL THEN nullif(trim(p_public_bio), '') ELSE public_bio END,
    public_avatar = coalesce(nullif(trim(p_public_avatar), ''), public_avatar),
    public_city = CASE WHEN p_public_city IS NOT NULL THEN nullif(trim(p_public_city), '') ELSE public_city END,
    is_public = coalesce(p_is_public, is_public),
    updated_at = NOW()
  WHERE id = v_user_id
  RETURNING * INTO v_profile;

  IF p_public_name IS NOT NULL AND nullif(trim(p_public_name), '') IS NOT NULL THEN
    v_new_slug := public.generate_profile_slug(v_user_id, p_public_name);
    IF v_new_slug IS DISTINCT FROM v_profile.slug THEN
      UPDATE public.profiles SET slug = v_new_slug, updated_at = NOW() WHERE id = v_user_id
      RETURNING * INTO v_profile;
    END IF;
  END IF;

  RETURN public.get_universal_profile(v_user_id);
END;
$$;

-- Backfill existing profiles
DO $$
DECLARE
  v_row RECORD;
BEGIN
  FOR v_row IN SELECT id FROM public.profiles WHERE invora_id IS NULL LOOP
    PERFORM public.ensure_invora_id(v_row.id);
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.ensure_invora_id(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_universal_profile(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_profile_by_slug(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_public_profile(TEXT, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated;
