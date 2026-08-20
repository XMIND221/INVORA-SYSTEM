import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { styleBriefForCategory } from '@/lib/style-brief';
import { styleKitToVariantPreset, styleKitsForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import type { CreativeFamilyId, CreativeLineId } from '@/lib/signature-studio/lines';
import { CREATIVE_FAMILIES, familyForLine } from '@/lib/signature-studio/lines';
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
  families: BrandingFamilyGroup[];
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
  const withLines = allKits.some((k) => k.signatureLineId);
  if (!withLines) return [];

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
  if (allKits.length === 0) return null;

  const seed = brandingSeedFromDraft(draft);
  const families = buildFamilyGroups(allKits);

  const recommendedFamilyId = defaultFamilyForSlug(slug, draft.universe);
  const recommendedLineId = defaultLineForSlug(slug, draft.universe);

  const familyKits =
    families.find((f) => f.id === recommendedFamilyId)?.kits ??
    families[0]?.kits ??
    allKits;

  const lineKits = familyKits.filter((k) => k.signatureLineId === recommendedLineId);
  const pool = lineKits.length > 0 ? lineKits : familyKits.length > 0 ? familyKits : allKits;

  const titleLen = (draft.title || draft.categoryLabel).trim().length;
  const photoBoost = draft.coverUri ? 1 : 0;
  const kitOffset = (seed + titleLen + photoBoost * 7) % Math.max(pool.length, 1);
  const signatureOrder = rotate(pool.length > 0 ? pool : allKits, kitOffset);
  const recommendedKit = signatureOrder[0] ?? allKits[0]!;

  return {
    brief,
    families,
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
  if (kit.primarySupportKind) {
    const labels: Record<string, string> = {
      affiche: 'Affiche',
      invitation: 'Invitation',
      digital: 'Pass',
      billet: 'Billet',
      story: 'Story',
    };
    return labels[kit.primarySupportKind] ?? kit.primarySupportKind;
  }
  return '';
}

/** Numéro catalogue 01–10, stable par sous-catégorie */
export function formatKitIndex(index: number): string {
  return String(Math.max(1, index)).padStart(2, '0');
}

export function numberedKitLabel(kit: StyleKit, name?: string): string {
  const label = name ?? kit.label;
  return `${formatKitIndex(kit.index)} · ${label}`;
}
