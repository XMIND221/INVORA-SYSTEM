-- PHASE 33 — INVORA CREATIVE ENGINE
-- Studio créatif automatique : variantes, kit communication, designs pass/badge/ticket/poster

-- ─── Extensions colonnes events ───
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS creative_category TEXT,
  ADD COLUMN IF NOT EXISTS selected_variant_id UUID,
  ADD COLUMN IF NOT EXISTS creative_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS creative_kit_ready BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS creative_generated_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_events_creative_status ON public.events (creative_status);
CREATE INDEX IF NOT EXISTS idx_events_creative_category ON public.events (creative_category);

-- ─── Enums ───
DO $$ BEGIN
  CREATE TYPE public.creative_asset_kind AS ENUM (
    'poster_a4', 'poster_a3', 'story_instagram', 'post_instagram',
    'banner_facebook', 'banner_whatsapp', 'event_cover', 'mobile_share_card',
    'invitation', 'ticket', 'badge', 'digital_pass', 'wallet_pass'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.invitation_style AS ENUM (
    'classique', 'premium', 'luxe', 'africain', 'vip'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.ticket_tier_design AS ENUM (
    'standard', 'vip', 'vvip', 'backstage', 'presse', 'staff'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.badge_role_design AS ENUM (
    'participant', 'vip', 'exposant', 'presse', 'staff', 'organisateur'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ─── creative_templates (identité par catégorie) ───
CREATE TABLE IF NOT EXISTS public.creative_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug TEXT NOT NULL UNIQUE,
  category_label TEXT NOT NULL,
  identity_base JSONB NOT NULL DEFAULT '{}'::JSONB,
  variant_presets JSONB NOT NULL DEFAULT '[]'::JSONB,
  kit_asset_kinds TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── creative_variants (5 par événement) ───
CREATE TABLE IF NOT EXISTS public.creative_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  template_id UUID REFERENCES public.creative_templates(id),
  variant_index SMALLINT NOT NULL CHECK (variant_index BETWEEN 1 AND 5),
  name TEXT NOT NULL,
  label TEXT NOT NULL,
  identity JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_selected BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, variant_index)
);

CREATE INDEX IF NOT EXISTS idx_creative_variants_event ON public.creative_variants (event_id);

-- ─── creative_assets (supports générés) ───
CREATE TABLE IF NOT EXISTS public.creative_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.creative_variants(id) ON DELETE CASCADE,
  asset_kind public.creative_asset_kind NOT NULL,
  label TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'png',
  width_px INTEGER,
  height_px INTEGER,
  storage_path TEXT,
  spec JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_downloadable BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (variant_id, asset_kind)
);

CREATE INDEX IF NOT EXISTS idx_creative_assets_event ON public.creative_assets (event_id);

-- ─── creative_downloads (audit téléchargements) ───
CREATE TABLE IF NOT EXISTS public.creative_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.creative_assets(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  format TEXT NOT NULL DEFAULT 'png',
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_creative_downloads_asset ON public.creative_downloads (asset_id);

-- ─── pass_designs ───
CREATE TABLE IF NOT EXISTS public.pass_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.creative_variants(id) ON DELETE CASCADE,
  pass_type TEXT NOT NULL DEFAULT 'digital',
  design_spec JSONB NOT NULL DEFAULT '{}'::JSONB,
  qr_binding TEXT NOT NULL DEFAULT 'universal_pass',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, pass_type)
);

-- ─── badge_designs ───
CREATE TABLE IF NOT EXISTS public.badge_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.creative_variants(id) ON DELETE CASCADE,
  badge_role public.badge_role_design NOT NULL,
  design_spec JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, badge_role)
);

-- ─── ticket_designs ───
CREATE TABLE IF NOT EXISTS public.ticket_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.creative_variants(id) ON DELETE CASCADE,
  ticket_tier public.ticket_tier_design NOT NULL,
  design_spec JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, ticket_tier)
);

-- ─── poster_designs ───
CREATE TABLE IF NOT EXISTS public.poster_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.creative_variants(id) ON DELETE CASCADE,
  poster_format TEXT NOT NULL,
  design_spec JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, poster_format)
);

-- ─── Bucket creative-assets ───
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'creative-assets',
  'creative-assets',
  FALSE,
  52428800,
  ARRAY['image/png', 'image/jpeg', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- ─── Seed templates (14 catégories × 5 variantes) ───
INSERT INTO public.creative_templates (category_slug, category_label, identity_base, variant_presets, kit_asset_kinds)
VALUES
  ('mariage', 'Mariage',
   '{"palette":{"primary":"#F8F6F0","accent":"#C9A962","text":"#1A1A1A"},"typography":{"display":"Playfair Display","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"elegance_blanche","label":"Élégance Blanche"},{"index":2,"name":"prestige_noir_or","label":"Prestige Noir & Or"},{"index":3,"name":"royal_africain","label":"Royal Africain"},{"index":4,"name":"minimal_moderne","label":"Minimal Moderne"},{"index":5,"name":"luxe_premium","label":"Luxe Premium"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('bapteme', 'Baptême',
   '{"palette":{"primary":"#E8F4FC","accent":"#4A90D9","text":"#1A2B3C"},"typography":{"display":"Cormorant Garamond","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"ciel_ange","label":"Ciel Ange"},{"index":2,"name":"douceur_pastel","label":"Douceur Pastel"},{"index":3,"name":"tradition_famille","label":"Tradition Famille"},{"index":4,"name":"moderne_joyeux","label":"Moderne Joyeux"},{"index":5,"name":"luxe_serenite","label":"Luxe Sérénité"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('anniversaire', 'Anniversaire',
   '{"palette":{"primary":"#1A1028","accent":"#FF6B9D","text":"#FFFFFF"},"typography":{"display":"Archivo Black","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"festif_neon","label":"Festif Néon"},{"index":2,"name":"elegant_or","label":"Élégant Or"},{"index":3,"name":"pop_color","label":"Pop Color"},{"index":4,"name":"minimal_chic","label":"Minimal Chic"},{"index":5,"name":"vip_exclusive","label":"VIP Exclusive"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('conference', 'Conférence',
   '{"palette":{"primary":"#0F172A","accent":"#3B82F6","text":"#F1F5F9"},"typography":{"display":"Inter","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"corporate_blue","label":"Corporate Blue"},{"index":2,"name":"tech_modern","label":"Tech Moderne"},{"index":3,"name":"executive_noir","label":"Executive Noir"},{"index":4,"name":"innovation_vert","label":"Innovation Vert"},{"index":5,"name":"summit_premium","label":"Summit Premium"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('formation', 'Formation',
   '{"palette":{"primary":"#F0FDF4","accent":"#16A34A","text":"#14532D"},"typography":{"display":"Inter","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"academique","label":"Académique"},{"index":2,"name":"workshop_dynamique","label":"Workshop Dynamique"},{"index":3,"name":"pro_certif","label":"Pro Certif"},{"index":4,"name":"digital_learning","label":"Digital Learning"},{"index":5,"name":"expert_premium","label":"Expert Premium"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('concert', 'Concert',
   '{"palette":{"primary":"#0A0A0A","accent":"#E11D48","text":"#FAFAFA"},"typography":{"display":"Archivo Black","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"scene_live","label":"Scène Live"},{"index":2,"name":"underground","label":"Underground"},{"index":3,"name":"festival_vibes","label":"Festival Vibes"},{"index":4,"name":"acoustique_intime","label":"Acoustique Intime"},{"index":5,"name":"arena_premium","label":"Arena Premium"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('festival', 'Festival',
   '{"palette":{"primary":"#1E1B4B","accent":"#A855F7","text":"#F5F3FF"},"typography":{"display":"Archivo Black","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"multicolor","label":"Multicolor"},{"index":2,"name":"tropical","label":"Tropical"},{"index":3,"name":"afrobeat","label":"Afrobeat"},{"index":4,"name":"nocturne","label":"Nocturne"},{"index":5,"name":"prestige_vip","label":"Prestige VIP"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('networking', 'Networking',
   '{"palette":{"primary":"#18181B","accent":"#F59E0B","text":"#FAFAFA"},"typography":{"display":"Inter","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"business_connect","label":"Business Connect"},{"index":2,"name":"startup_hub","label":"Startup Hub"},{"index":3,"name":"executive_club","label":"Executive Club"},{"index":4,"name":"afrique_rising","label":"Afrique Rising"},{"index":5,"name":"elite_network","label":"Élite Network"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('gala', 'Gala',
   '{"palette":{"primary":"#0C0A09","accent":"#D4AF37","text":"#FAFAF9"},"typography":{"display":"Playfair Display","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"black_tie","label":"Black Tie"},{"index":2,"name":"red_carpet","label":"Red Carpet"},{"index":3,"name":"charity_elegance","label":"Charity Élégance"},{"index":4,"name":"african_royalty","label":"African Royalty"},{"index":5,"name":"diamond_night","label":"Diamond Night"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('entreprise', 'Entreprise',
   '{"palette":{"primary":"#1E293B","accent":"#0EA5E9","text":"#F8FAFC"},"typography":{"display":"Inter","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"corporate_standard","label":"Corporate Standard"},{"index":2,"name":"brand_identity","label":"Brand Identity"},{"index":3,"name":"annual_meeting","label":"Annual Meeting"},{"index":4,"name":"innovation_day","label":"Innovation Day"},{"index":5,"name":"executive_summit","label":"Executive Summit"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('exposition', 'Exposition',
   '{"palette":{"primary":"#FAFAFA","accent":"#6366F1","text":"#171717"},"typography":{"display":"Instrument Serif","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"galerie_blanche","label":"Galerie Blanche"},{"index":2,"name":"vernissage_noir","label":"Vernissage Noir"},{"index":3,"name":"art_contemporain","label":"Art Contemporain"},{"index":4,"name":"heritage_culture","label":"Heritage Culture"},{"index":5,"name":"curator_premium","label":"Curator Premium"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('sport', 'Sport',
   '{"palette":{"primary":"#052E16","accent":"#22C55E","text":"#F0FDF4"},"typography":{"display":"Archivo Black","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"stadium_energy","label":"Stadium Energy"},{"index":2,"name":"champion_gold","label":"Champion Or"},{"index":3,"name":"team_spirit","label":"Team Spirit"},{"index":4,"name":"urban_sport","label":"Urban Sport"},{"index":5,"name":"elite_competition","label":"Elite Competition"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('soiree_privee', 'Soirée privée',
   '{"palette":{"primary":"#1C1917","accent":"#FB7185","text":"#FAFAF9"},"typography":{"display":"Playfair Display","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"intime_chic","label":"Intime Chic"},{"index":2,"name":"cocktail_luxe","label":"Cocktail Luxe"},{"index":3,"name":"rooftop_night","label":"Rooftop Night"},{"index":4,"name":"secret_garden","label":"Secret Garden"},{"index":5,"name":"exclusive_club","label":"Exclusive Club"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card']),
  ('experience_vip', 'Expérience VIP',
   '{"palette":{"primary":"#09090B","accent":"#EAB308","text":"#FAFAFA"},"typography":{"display":"Playfair Display","body":"Inter"}}'::JSONB,
   '[{"index":1,"name":"platinum","label":"Platinum"},{"index":2,"name":"gold_signature","label":"Gold Signature"},{"index":3,"name":"diamond_access","label":"Diamond Access"},{"index":4,"name":"royal_africa","label":"Royal Africa"},{"index":5,"name":"ultra_exclusive","label":"Ultra Exclusive"}]'::JSONB,
   ARRAY['poster_a4','poster_a3','story_instagram','post_instagram','banner_facebook','banner_whatsapp','event_cover','mobile_share_card'])
ON CONFLICT (category_slug) DO NOTHING;

-- ─── Helper : résoudre catégorie ───
CREATE OR REPLACE FUNCTION public.resolve_creative_category(p_event_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_cat TEXT;
  v_desc TEXT;
BEGIN
  SELECT creative_category, description INTO v_cat, v_desc FROM public.events WHERE id = p_event_id;
  IF v_cat IS NOT NULL AND length(trim(v_cat)) > 0 THEN
    RETURN lower(trim(v_cat));
  END IF;
  IF v_desc ~ '^\[([^\]]+)\]' THEN
    RETURN lower(regexp_replace(substring(v_desc from '^\[([^\]]+)\]'), '[^a-zA-Z0-9]+', '_', 'g'));
  END IF;
  RETURN 'experience_vip';
END;
$$;

-- ─── Génération 5 variantes ───
CREATE OR REPLACE FUNCTION public.generate_creative_variants(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_cat TEXT;
  v_tpl public.creative_templates%ROWTYPE;
  v_preset JSONB;
  v_idx SMALLINT;
  v_identity JSONB;
  v_variant_id UUID;
  v_count INT := 0;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  v_cat := public.resolve_creative_category(p_event_id);
  SELECT * INTO v_tpl FROM public.creative_templates WHERE category_slug = v_cat AND is_active;
  IF NOT FOUND THEN
    SELECT * INTO v_tpl FROM public.creative_templates WHERE category_slug = 'experience_vip';
  END IF;

  DELETE FROM public.creative_variants WHERE event_id = p_event_id;

  FOR v_preset IN SELECT * FROM jsonb_array_elements(v_tpl.variant_presets)
  LOOP
    v_idx := (v_preset->>'index')::SMALLINT;
    v_identity := v_tpl.identity_base
      || jsonb_build_object(
        'variantName', v_preset->>'name',
        'variantLabel', v_preset->>'label',
        'eventId', p_event_id,
        'eventTitle', v_event.title,
        'category', v_cat,
        'universe', v_event.universe::TEXT
      );

    INSERT INTO public.creative_variants (event_id, template_id, variant_index, name, label, identity)
    VALUES (p_event_id, v_tpl.id, v_idx, v_preset->>'name', v_preset->>'label', v_identity)
    RETURNING id INTO v_variant_id;
    v_count := v_count + 1;
  END LOOP;

  UPDATE public.events
  SET creative_category = v_cat,
      creative_status = 'variants_ready',
      creative_generated_at = NOW(),
      updated_at = NOW()
  WHERE id = p_event_id;

  RETURN jsonb_build_object('eventId', p_event_id, 'variantsGenerated', v_count, 'category', v_cat);
END;
$$;

-- ─── Sélection variante + génération kit ───
CREATE OR REPLACE FUNCTION public.select_creative_variant(p_event_id UUID, p_variant_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;
  IF NOT public.is_event_organizer(p_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.creative_variants
    WHERE id = p_variant_id AND event_id = p_event_id
  ) THEN
    RAISE EXCEPTION 'variant_not_found';
  END IF;

  UPDATE public.creative_variants SET is_selected = FALSE WHERE event_id = p_event_id;
  UPDATE public.creative_variants SET is_selected = TRUE WHERE id = p_variant_id;

  UPDATE public.events
  SET selected_variant_id = p_variant_id,
      creative_status = 'variant_selected',
      updated_at = NOW()
  WHERE id = p_event_id;

  RETURN public.generate_creative_kit(p_event_id);
END;
$$;

-- ─── Génération kit communication ───
CREATE OR REPLACE FUNCTION public.generate_creative_kit(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_variant public.creative_variants%ROWTYPE;
  v_identity JSONB;
  v_asset RECORD;
  v_count INT := 0;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'event_not_found'; END IF;

  SELECT * INTO v_variant FROM public.creative_variants
  WHERE event_id = p_event_id AND is_selected = TRUE
  ORDER BY variant_index LIMIT 1;

  IF NOT FOUND THEN
    SELECT * INTO v_variant FROM public.creative_variants
    WHERE event_id = p_event_id ORDER BY variant_index LIMIT 1;
    IF NOT FOUND THEN RAISE EXCEPTION 'no_variants'; END IF;
  END IF;

  v_identity := v_variant.identity;

  DELETE FROM public.creative_assets WHERE event_id = p_event_id;
  DELETE FROM public.pass_designs WHERE event_id = p_event_id;
  DELETE FROM public.badge_designs WHERE event_id = p_event_id;
  DELETE FROM public.ticket_designs WHERE event_id = p_event_id;
  DELETE FROM public.poster_designs WHERE event_id = p_event_id;

  FOR v_asset IN
    SELECT * FROM (VALUES
      ('poster_a4'::public.creative_asset_kind, 'Affiche A4', 'pdf', 2480, 3508),
      ('poster_a3'::public.creative_asset_kind, 'Affiche A3', 'pdf', 3508, 4961),
      ('story_instagram'::public.creative_asset_kind, 'Story Instagram', 'png', 1080, 1920),
      ('post_instagram'::public.creative_asset_kind, 'Post Instagram', 'png', 1080, 1080),
      ('banner_facebook'::public.creative_asset_kind, 'Bannière Facebook', 'png', 1200, 630),
      ('banner_whatsapp'::public.creative_asset_kind, 'Bannière WhatsApp', 'png', 800, 418),
      ('event_cover'::public.creative_asset_kind, 'Couverture événement', 'png', 1920, 1080),
      ('mobile_share_card'::public.creative_asset_kind, 'Carte partage mobile', 'png', 1080, 1350)
    ) AS t(kind, label, fmt, w, h)
  LOOP
    INSERT INTO public.creative_assets (event_id, variant_id, asset_kind, label, format, width_px, height_px, spec)
    VALUES (
      p_event_id, v_variant.id, v_asset.kind, v_asset.label, v_asset.fmt,
      v_asset.w, v_asset.h,
      v_identity || jsonb_build_object('assetKind', v_asset.kind::TEXT, 'qrBinding', 'universal_pass')
    );
    v_count := v_count + 1;
  END LOOP;

  INSERT INTO public.poster_designs (event_id, variant_id, poster_format, design_spec)
  SELECT p_event_id, v_variant.id, fmt, v_identity || jsonb_build_object('format', fmt)
  FROM (VALUES ('a4'), ('a3')) AS p(fmt);

  INSERT INTO public.pass_designs (event_id, variant_id, pass_type, design_spec)
  VALUES (p_event_id, v_variant.id, 'digital', v_identity || '{"passUrl":"invora.app/pass/{reference}"}'::JSONB);

  INSERT INTO public.ticket_designs (event_id, variant_id, ticket_tier, design_spec)
  SELECT p_event_id, v_variant.id, tier::public.ticket_tier_design,
         v_identity || jsonb_build_object('tier', tier::TEXT)
  FROM unnest(ARRAY['standard','vip','vvip','backstage','presse','staff']::TEXT[]) AS tier;

  INSERT INTO public.badge_designs (event_id, variant_id, badge_role, design_spec)
  SELECT p_event_id, v_variant.id, role::public.badge_role_design,
         v_identity || jsonb_build_object('role', role::TEXT)
  FROM unnest(ARRAY['participant','vip','exposant','presse','staff','organisateur']::TEXT[]) AS role;

  UPDATE public.events
  SET design_identity = v_identity,
      design_fingerprint = v_variant.name || '::' || p_event_id::TEXT,
      design_generated_at = NOW(),
      creative_kit_ready = TRUE,
      creative_status = 'kit_ready',
      selected_variant_id = v_variant.id,
      updated_at = NOW()
  WHERE id = p_event_id;

  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'variantId', v_variant.id,
    'variantLabel', v_variant.label,
    'assetsGenerated', v_count
  );
END;
$$;

-- ─── Dashboard studio ───
CREATE OR REPLACE FUNCTION public.get_creative_studio(p_event_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_variants JSONB;
  v_assets JSONB;
BEGIN
  IF auth.uid() IS NULL AND current_setting('request.jwt.claims', true) IS NULL THEN
    RAISE EXCEPTION 'auth_required';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN RETURN NULL; END IF;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', cv.id,
      'index', cv.variant_index,
      'name', cv.name,
      'label', cv.label,
      'isSelected', cv.is_selected,
      'identity', cv.identity
    ) ORDER BY cv.variant_index
  ), '[]'::JSONB) INTO v_variants
  FROM public.creative_variants cv WHERE cv.event_id = p_event_id;

  SELECT COALESCE(jsonb_agg(
    jsonb_build_object(
      'id', ca.id,
      'kind', ca.asset_kind,
      'label', ca.label,
      'format', ca.format,
      'widthPx', ca.width_px,
      'heightPx', ca.height_px,
      'storagePath', ca.storage_path,
      'spec', ca.spec
    ) ORDER BY ca.asset_kind::TEXT
  ), '[]'::JSONB) INTO v_assets
  FROM public.creative_assets ca
  WHERE ca.event_id = p_event_id
    AND ca.variant_id = COALESCE(v_event.selected_variant_id, (
      SELECT id FROM public.creative_variants WHERE event_id = p_event_id AND is_selected LIMIT 1
    ));

  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'category', v_event.creative_category,
    'status', v_event.creative_status,
    'kitReady', v_event.creative_kit_ready,
    'selectedVariantId', v_event.selected_variant_id,
    'variants', v_variants,
    'assets', v_assets,
    'invitationStyles', jsonb_build_array('classique','premium','luxe','africain','vip'),
    'ticketTiers', jsonb_build_array('standard','vip','vvip','backstage','presse','staff'),
    'badgeRoles', jsonb_build_array('participant','vip','exposant','presse','staff','organisateur')
  );
END;
$$;

-- ─── Log téléchargement ───
CREATE OR REPLACE FUNCTION public.log_creative_download(p_asset_id UUID, p_format TEXT DEFAULT 'png')
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_event_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'auth_required'; END IF;

  SELECT event_id INTO v_event_id FROM public.creative_assets WHERE id = p_asset_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'asset_not_found'; END IF;
  IF NOT public.is_event_organizer(v_event_id) THEN RAISE EXCEPTION 'forbidden'; END IF;

  INSERT INTO public.creative_downloads (asset_id, user_id, format)
  VALUES (p_asset_id, auth.uid(), coalesce(p_format, 'png'))
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

-- ─── create_experience avec catégorie ───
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
  p_creative_category TEXT DEFAULT NULL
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
    || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);

  INSERT INTO public.events (
    slug, title, description, universe, visibility, status,
    organizer_id, starts_at, ends_at, location, cover_url, capacity, creative_category
  ) VALUES (
    v_slug, trim(p_title), p_description, p_universe, p_visibility, 'draft',
    v_uid, p_starts_at, p_ends_at, p_location, p_cover_url, p_capacity,
    lower(trim(p_creative_category))
  )
  RETURNING id INTO v_id;

  INSERT INTO public.event_metrics (event_id) VALUES (v_id) ON CONFLICT DO NOTHING;
  INSERT INTO public.event_roles (event_id, user_id, role) VALUES (v_id, v_uid, 'owner')
  ON CONFLICT DO NOTHING;

  PERFORM public.log_event_audit('experience_created', v_id, jsonb_build_object('universe', p_universe));
  RETURN v_id;
END;
$$;

-- ─── publish_experience → déclenche Creative Engine ───
CREATE OR REPLACE FUNCTION public.publish_experience(p_event_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result JSONB;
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
    PERFORM public.log_event_audit('creative_variants_generated', p_event_id, v_result);
  EXCEPTION WHEN OTHERS THEN
    UPDATE public.events SET creative_status = 'failed' WHERE id = p_event_id;
    PERFORM public.log_event_audit('creative_generation_failed', p_event_id,
      jsonb_build_object('error', SQLERRM));
  END;

  RETURN p_event_id;
END;
$$;

-- ─── RLS ───
ALTER TABLE public.creative_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creative_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pass_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badge_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poster_designs ENABLE ROW LEVEL SECURITY;

CREATE POLICY creative_templates_read ON public.creative_templates FOR SELECT TO authenticated USING (is_active);
CREATE POLICY creative_variants_org ON public.creative_variants FOR SELECT TO authenticated
  USING (public.is_event_organizer(event_id) OR public.has_event_role(event_id, ARRAY['staff','scanner']));
CREATE POLICY creative_assets_org ON public.creative_assets FOR SELECT TO authenticated
  USING (public.is_event_organizer(event_id));
CREATE POLICY creative_downloads_org ON public.creative_downloads FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY pass_designs_org ON public.pass_designs FOR SELECT TO authenticated
  USING (public.is_event_organizer(event_id));
CREATE POLICY badge_designs_org ON public.badge_designs FOR SELECT TO authenticated
  USING (public.is_event_organizer(event_id));
CREATE POLICY ticket_designs_org ON public.ticket_designs FOR SELECT TO authenticated
  USING (public.is_event_organizer(event_id));
CREATE POLICY poster_designs_org ON public.poster_designs FOR SELECT TO authenticated
  USING (public.is_event_organizer(event_id));

-- ─── Grants ───
GRANT SELECT ON public.creative_templates TO authenticated;
GRANT SELECT ON public.creative_variants TO authenticated;
GRANT SELECT ON public.creative_assets TO authenticated;
GRANT SELECT ON public.creative_downloads TO authenticated;
GRANT SELECT ON public.pass_designs TO authenticated;
GRANT SELECT ON public.badge_designs TO authenticated;
GRANT SELECT ON public.ticket_designs TO authenticated;
GRANT SELECT ON public.poster_designs TO authenticated;

GRANT EXECUTE ON FUNCTION public.generate_creative_variants(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.select_creative_variant(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_creative_kit(UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_creative_studio(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_creative_download(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_creative_category(UUID) TO authenticated;
