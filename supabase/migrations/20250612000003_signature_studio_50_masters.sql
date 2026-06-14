-- INVORA Signature Studio v2 — 50 masters globaux, packs par sous-catégorie (runtime mobile)
-- Les variant_presets parent restent compatibles v1; l'app mobile résout les packs signature à la volée.

ALTER TABLE public.creative_templates
  ADD COLUMN IF NOT EXISTS signature_studio_version SMALLINT NOT NULL DEFAULT 2;

COMMENT ON COLUMN public.creative_templates.signature_studio_version IS
  '2 = Signature Studio (50 masters, 15 lignes, packs sous-catégorie inviter/vendre)';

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
  FOR v_preset IN SELECT * FROM jsonb_array_elements(v_tpl.variant_presets) LOOP
    v_idx := (v_preset->>'index')::SMALLINT;
    v_identity := v_tpl.identity_base || jsonb_build_object(
      'variantName', v_preset->>'name',
      'variantLabel', v_preset->>'label',
      'styleKitId', COALESCE(v_preset->>'styleKitId', v_preset->>'name'),
      'signatureMasterId', v_preset->>'signatureMasterId',
      'signatureLineId', v_preset->>'signatureLineId',
      'signatureStudioVersion', COALESCE(v_tpl.signature_studio_version, 2),
      'mood', COALESCE(v_preset->'mood', '[]'::JSONB),
      'brief', v_preset->>'brief',
      'systemId', v_preset->>'systemId',
      'palette', COALESCE(v_preset->'palette', v_tpl.identity_base->'palette'),
      'eventId', p_event_id,
      'eventTitle', v_event.title,
      'category', v_cat,
      'universe', v_event.universe::TEXT);
    INSERT INTO public.creative_variants (event_id, template_id, variant_index, name, label, identity)
    VALUES (p_event_id, v_tpl.id, v_idx, v_preset->>'name', v_preset->>'label', v_identity);
    v_count := v_count + 1;
  END LOOP;
  UPDATE public.events
  SET creative_category = v_cat,
      creative_status = 'variants_ready',
      creative_generated_at = NOW(),
      updated_at = NOW()
  WHERE id = p_event_id;
  RETURN jsonb_build_object(
    'eventId', p_event_id,
    'variantsGenerated', v_count,
    'category', v_cat,
    'signatureStudioVersion', COALESCE(v_tpl.signature_studio_version, 2));
END;
$$;

-- Regénération studio post-publish (inchangé, inclut signature metadata via generate)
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
