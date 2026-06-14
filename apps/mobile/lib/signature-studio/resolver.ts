import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { buildStyleKit } from '@/lib/style-kits/factory';
import type { StyleKit } from '@/lib/style-kits/types';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { EVENT_SUBCATEGORIES } from '@/lib/event-subcategories';
import type { CreativeFamilyId, CreativeLineId } from '@/lib/signature-studio/lines';
import { familyForLine } from '@/lib/signature-studio/lines';
import {
  masterDefinition,
  SIGNATURE_MASTER_MAP,
  type SignatureMasterId,
} from '@/lib/signature-studio/masters';
import {
  defaultLineForSlug,
  resolveSignaturePack,
  signaturePackCacheKey,
  topLinesForSlug,
} from '@/lib/signature-studio/packs';

const kitCache = new Map<string, StyleKit[]>();

function subcategoryMeta(slug: CreativeCategorySlug, universe?: MotherCardUniverse) {
  return universe
    ? EVENT_SUBCATEGORIES.find((s) => s.slug === slug && s.universe === universe)
    : EVENT_SUBCATEGORIES.find((s) => s.slug === slug);
}

export function buildStyleKitsFromSignaturePack(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleKit[] {
  const cacheKey = signaturePackCacheKey(slug, universe);
  const cached = kitCache.get(cacheKey);
  if (cached) return cached;

  const meta = subcategoryMeta(slug, universe);
  const pack = resolveSignaturePack(slug, universe);

  const kits = pack.map((masterId, i) => {
    const master = SIGNATURE_MASTER_MAP[masterId]!;
    const def = masterDefinition(master, slug, i + 1);
    const kit = buildStyleKit(slug, def);
    const contextualLabel = meta?.label
      ? `${meta.label} · ${master.label}`
      : master.label;
    const contextualBrief = meta?.description
      ? `${meta.description} — ${master.brief}`
      : master.brief;

    return {
      ...kit,
      id: `${slug}-${master.id}`,
      label: contextualLabel,
      brief: contextualBrief,
      differentiationTags: [
        ...new Set([...kit.differentiationTags, master.lineId, master.id]),
      ],
      signatureMasterId: master.id,
      signatureLineId: master.lineId,
    } as StyleKit;
  });

  kitCache.set(cacheKey, kits);
  return kits;
}

export function styleKitFromMasterId(
  slug: CreativeCategorySlug,
  masterId: SignatureMasterId,
  universe?: MotherCardUniverse,
): StyleKit | undefined {
  return buildStyleKitsFromSignaturePack(slug, universe).find(
    (k) => k.signatureMasterId === masterId,
  );
}

export function kitsForLine(
  slug: CreativeCategorySlug,
  lineId: CreativeLineId,
  universe?: MotherCardUniverse,
): StyleKit[] {
  return buildStyleKitsFromSignaturePack(slug, universe).filter(
    (k) => k.signatureLineId === lineId,
  );
}

export function kitsForFamily(
  slug: CreativeCategorySlug,
  familyId: CreativeFamilyId,
  universe?: MotherCardUniverse,
): StyleKit[] {
  return buildStyleKitsFromSignaturePack(slug, universe).filter((k) => {
    if (!k.signatureLineId) return false;
    return familyForLine(k.signatureLineId).id === familyId;
  });
}

export function defaultFamilyForSlug(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): CreativeFamilyId {
  return familyForLine(defaultLineForSlug(slug, universe)).id;
}

export { resolveSignaturePack, topLinesForSlug, defaultLineForSlug };
