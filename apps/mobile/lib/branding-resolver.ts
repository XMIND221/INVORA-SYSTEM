import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { styleBriefForCategory, type BrandingDirection } from '@/lib/style-brief';
import { styleKitToVariantPreset, styleKitsForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import type { CreativeFamilyId, CreativeLineId } from '@/lib/signature-studio/lines';
import { CREATIVE_FAMILIES, familyForLine, lineById } from '@/lib/signature-studio/lines';
import { defaultFamilyForSlug, defaultLineForSlug } from '@/lib/signature-studio/resolver';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type BrandingFamilyGroup = {
  id: CreativeFamilyId;
  label: string;
  tagline: string;
  accent: string;
  kits: StyleKit[];
};

export type BrandingPlan = {
  brief: ReturnType<typeof styleBriefForCategory>;
  directions: Array<BrandingDirection & { kits: StyleKit[] }>;
  families: BrandingFamilyGroup[];
  recommendedDirectionId: string;
  recommendedFamilyId: CreativeFamilyId;
  recommendedLineId: CreativeLineId;
  recommendedKit: StyleKit;
  recommendedVariant: VariantPreset;
  signatureOrder: StyleKit[];
  allKits: StyleKit[];
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rotate<T>(items: T[], offset: number): T[] {
  if (items.length === 0) return items;
  const n = offset % items.length;
  return [...items.slice(n), ...items.slice(0, n)];
}

export function brandingSeedFromDraft(
  draft: Pick<
    ExperienceCreateDraft,
    'categorySlug' | 'title' | 'subtitle' | 'coverUri' | 'organizer' | 'universe'
  >,
): number {
  const key = [
    draft.categorySlug,
    draft.universe ?? '',
    draft.title.trim(),
    draft.subtitle.trim(),
    draft.organizer.trim(),
    draft.coverUri ? 'photo' : 'no-photo',
  ].join('|');
  return hashSeed(key);
}

function buildFamilyGroups(allKits: StyleKit[]): BrandingFamilyGroup[] {
  return CREATIVE_FAMILIES.map((family) => ({
    id: family.id,
    label: family.label,
    tagline: family.tagline,
    accent: family.accent,
    kits: allKits.filter(
      (k) => k.signatureLineId && familyForLine(k.signatureLineId).id === family.id,
    ),
  })).filter((f) => f.kits.length > 0);
}

export function resolveBrandingPlan(
  draft: Pick<
    ExperienceCreateDraft,
    'categorySlug' | 'categoryLabel' | 'title' | 'subtitle' | 'coverUri' | 'organizer' | 'universe'
  >,
): BrandingPlan | null {
  if (!draft.categorySlug) return null;

  const slug = draft.categorySlug as CreativeCategorySlug;
  const brief = styleBriefForCategory(slug, draft.universe);
  const allKits = styleKitsForCategory(slug, draft.universe);
  const seed = brandingSeedFromDraft(draft);
  const families = buildFamilyGroups(allKits);

  const directions = brief.directions.map((d) => ({
    ...d,
    kits: d.kitIndices
      .map((idx) => allKits.find((k) => k.index === idx))
      .filter((k): k is StyleKit => !!k),
  }));

  const nonEmptyDirections = directions.filter((d) => d.kits.length > 0);
  const recommendedFamilyId = defaultFamilyForSlug(slug, draft.universe);
  const recommendedLineId = defaultLineForSlug(slug, draft.universe);

  const familyKits =
    families.find((f) => f.id === recommendedFamilyId)?.kits ??
    families[0]?.kits ??
    allKits;

  const lineKits = familyKits.filter((k) => k.signatureLineId === recommendedLineId);
  const pool = lineKits.length > 0 ? lineKits : familyKits;

  const titleLen = (draft.title || draft.categoryLabel).trim().length;
  const photoBoost = draft.coverUri ? 1 : 0;
  const kitOffset = (seed + titleLen + photoBoost * 7) % Math.max(pool.length, 1);
  const signatureOrder = rotate(pool.length > 0 ? pool : allKits, kitOffset);
  const recommendedKit = signatureOrder[0] ?? allKits[0]!;

  const directionPick = seed % Math.max(nonEmptyDirections.length, 1);
  const recommendedDirection = nonEmptyDirections[directionPick] ?? nonEmptyDirections[0];

  return {
    brief,
    directions: nonEmptyDirections,
    families,
    recommendedDirectionId: recommendedDirection?.id ?? 'default',
    recommendedFamilyId,
    recommendedLineId,
    recommendedKit,
    recommendedVariant: styleKitToVariantPreset(recommendedKit) as VariantPreset,
    signatureOrder: signatureOrder.length > 0 ? signatureOrder : allKits,
    allKits,
  };
}

export function variantPresetForKit(_slug: CreativeCategorySlug, kit: StyleKit): VariantPreset {
  return styleKitToVariantPreset(kit) as VariantPreset;
}

export function lineLabelForKit(kit: StyleKit): string {
  return kit.signatureLineId ? lineById(kit.signatureLineId).label : '';
}
