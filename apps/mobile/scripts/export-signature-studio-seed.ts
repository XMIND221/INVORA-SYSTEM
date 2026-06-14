/**
 * Export Signature Studio packs → supabase migration seed
 * Run: cd apps/mobile && npx tsx scripts/export-signature-studio-seed.ts
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CREATIVE_CATEGORIES } from '../lib/creative-categories';
import { buildStyleKitsFromSignaturePack } from '../lib/signature-studio/resolver';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(scriptDir, '..', '..', '..');
const outDir = join(repoRoot, 'supabase', 'migrations');
mkdirSync(outDir, { recursive: true });

type Preset = Record<string, unknown>;

function kitToPreset(kit: ReturnType<typeof buildStyleKitsFromSignaturePack>[number]): Preset {
  return {
    index: kit.index,
    name: kit.name,
    label: kit.label,
    styleKitId: kit.id,
    signatureMasterId: kit.signatureMasterId,
    signatureLineId: kit.signatureLineId,
    mood: kit.mood,
    brief: kit.brief,
    systemId: kit.systemId,
    palette: kit.palette,
    typography: {
      display: kit.typography.display.slug,
      body: kit.typography.body.slug,
    },
    layout: kit.layout,
    ornament: {
      style: kit.ornament.style,
      assetKey: kit.ornament.assetKey,
    },
    differentiationTags: kit.differentiationTags,
  };
}

/** Parent slugs — templates DB par catégorie parente */
const PARENT_SLUGS = [
  'mariage', 'bapteme', 'anniversaire', 'conference', 'formation', 'concert',
  'festival', 'networking', 'gala', 'entreprise', 'exposition', 'sport',
  'soiree_privee', 'experience_vip', 'funerailles', 'ceremonie_religieuse',
] as const;

const sqlLines: string[] = [
  '-- INVORA Signature Studio v2 — 50 masters, packs sous-catégories (runtime mobile)',
  '-- Parent templates seeded from inviter packs; mobile resolves per slug+universe',
  '',
  `ALTER TABLE public.creative_templates
  ADD COLUMN IF NOT EXISTS signature_studio_version SMALLINT NOT NULL DEFAULT 2;`,
  '',
];

for (const slug of PARENT_SLUGS) {
  const inviterKits = buildStyleKitsFromSignaturePack(slug, 'inviter');
  const presets = inviterKits.map(kitToPreset);
  const json = JSON.stringify(presets).replace(/'/g, "''");
  sqlLines.push(
    `UPDATE public.creative_templates SET variant_presets = '${json}'::JSONB, signature_studio_version = 2 WHERE category_slug = '${slug}';`,
  );
}

sqlLines.push('');
sqlLines.push(`CREATE OR REPLACE FUNCTION public.generate_creative_variants(p_event_id UUID)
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
  IF NOT FOUND THEN SELECT * INTO v_tpl FROM public.creative_templates WHERE category_slug = 'experience_vip'; END IF;
  DELETE FROM public.creative_variants WHERE event_id = p_event_id;
  FOR v_preset IN SELECT * FROM jsonb_array_elements(v_tpl.variant_presets) LOOP
    v_idx := (v_preset->>'index')::SMALLINT;
    v_identity := v_tpl.identity_base || jsonb_build_object(
      'variantName', v_preset->>'name', 'variantLabel', v_preset->>'label',
      'styleKitId', COALESCE(v_preset->>'styleKitId', v_preset->>'name'),
      'signatureMasterId', v_preset->>'signatureMasterId',
      'signatureLineId', v_preset->>'signatureLineId',
      'signatureStudioVersion', COALESCE(v_tpl.signature_studio_version, 2),
      'mood', COALESCE(v_preset->'mood', '[]'::JSONB), 'brief', v_preset->>'brief',
      'systemId', v_preset->>'systemId',
      'palette', COALESCE(v_preset->'palette', v_tpl.identity_base->'palette'),
      'eventId', p_event_id, 'eventTitle', v_event.title, 'category', v_cat,
      'universe', v_event.universe::TEXT);
    INSERT INTO public.creative_variants (event_id, template_id, variant_index, name, label, identity)
    VALUES (p_event_id, v_tpl.id, v_idx, v_preset->>'name', v_preset->>'label', v_identity);
    v_count := v_count + 1;
  END LOOP;
  UPDATE public.events SET creative_category = v_cat, creative_status = 'variants_ready',
    creative_generated_at = NOW(), updated_at = NOW() WHERE id = p_event_id;
  RETURN jsonb_build_object('eventId', p_event_id, 'variantsGenerated', v_count, 'category', v_cat,
    'signatureStudioVersion', COALESCE(v_tpl.signature_studio_version, 2));
END;
$$;`);

const outPath = join(outDir, '20250612000003_signature_studio_50_masters.sql');
writeFileSync(outPath, sqlLines.join('\n') + '\n');

const meta = {
  version: 2,
  masterCount: 50,
  parentTemplates: PARENT_SLUGS.length,
  categoryCount: CREATIVE_CATEGORIES.length,
};
writeFileSync(
  join(repoRoot, 'supabase', 'seeds', 'signature-studio-meta.json'),
  JSON.stringify(meta, null, 2),
);

console.log(`Wrote ${outPath} (${PARENT_SLUGS.length} parent templates)`);
