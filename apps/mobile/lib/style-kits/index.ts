import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { StyleKit, StyleKitMoodFilter, VariantPresetProjection } from '@/lib/style-kits/types';
import { MARIAGE_STYLE_KITS } from '@/lib/style-kits/catalog/mariage';
import { BAPTEME_STYLE_KITS } from '@/lib/style-kits/catalog/bapteme';
import { ANNIVERSAIRE_STYLE_KITS } from '@/lib/style-kits/catalog/anniversaire';
import { CONFERENCE_STYLE_KITS } from '@/lib/style-kits/catalog/conference';
import { FORMATION_STYLE_KITS } from '@/lib/style-kits/catalog/formation';
import { CONCERT_STYLE_KITS } from '@/lib/style-kits/catalog/concert';
import { FESTIVAL_STYLE_KITS } from '@/lib/style-kits/catalog/festival';
import { NETWORKING_STYLE_KITS } from '@/lib/style-kits/catalog/networking';
import { GALA_STYLE_KITS } from '@/lib/style-kits/catalog/gala';
import { ENTREPRISE_STYLE_KITS } from '@/lib/style-kits/catalog/entreprise';
import { EXPOSITION_STYLE_KITS } from '@/lib/style-kits/catalog/exposition';
import { SPORT_STYLE_KITS } from '@/lib/style-kits/catalog/sport';
import { SOIREE_PRIVEE_STYLE_KITS } from '@/lib/style-kits/catalog/soiree_privee';
import { EXPERIENCE_VIP_STYLE_KITS } from '@/lib/style-kits/catalog/experience_vip';
import { FUNERAILLES_STYLE_KITS } from '@/lib/style-kits/catalog/funerailles';
import { CEREMONIE_RELIGIEUSE_STYLE_KITS } from '@/lib/style-kits/catalog/ceremonie_religieuse';
import {
  personalizationCacheKey,
  type ParentCategoryKey,
} from '@/lib/style-kits/category-template';
import { buildStyleKitsFromSignaturePack } from '@/lib/signature-studio/resolver';

/** Catalogues dédiés — sous-catégories à identité propre (≠ héritage parent) */
const SUBCATEGORY_STYLE_KITS: Partial<Record<CreativeCategorySlug, StyleKit[]>> = {
  funerailles: FUNERAILLES_STYLE_KITS,
  ceremonie_religieuse: CEREMONIE_RELIGIEUSE_STYLE_KITS,
};

/** 14 catégories parentes × 10 Style Kits */
export const PARENT_STYLE_KITS: Record<ParentCategoryKey, StyleKit[]> = {
  mariage: MARIAGE_STYLE_KITS,
  bapteme: BAPTEME_STYLE_KITS,
  anniversaire: ANNIVERSAIRE_STYLE_KITS,
  conference: CONFERENCE_STYLE_KITS,
  formation: FORMATION_STYLE_KITS,
  concert: CONCERT_STYLE_KITS,
  festival: FESTIVAL_STYLE_KITS,
  networking: NETWORKING_STYLE_KITS,
  gala: GALA_STYLE_KITS,
  entreprise: ENTREPRISE_STYLE_KITS,
  exposition: EXPOSITION_STYLE_KITS,
  sport: SPORT_STYLE_KITS,
  soiree_privee: SOIREE_PRIVEE_STYLE_KITS,
  experience_vip: EXPERIENCE_VIP_STYLE_KITS,
};

const kitCache = new Map<string, StyleKit[]>();

export function styleKitsForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleKit[] {
  const cacheKey = personalizationCacheKey(slug, universe);
  const cached = kitCache.get(cacheKey);
  if (cached) return cached;

  const dedicated = SUBCATEGORY_STYLE_KITS[slug];
  if (dedicated) {
    kitCache.set(cacheKey, dedicated);
    return dedicated;
  }

  const signatureKits = buildStyleKitsFromSignaturePack(slug, universe);
  kitCache.set(cacheKey, signatureKits);
  return signatureKits;
}

export { parentCategoryForStyleKit } from '@/lib/style-kits/category-template';

export function styleKitForCategory(
  slug: CreativeCategorySlug,
  index: number,
  universe?: MotherCardUniverse,
): StyleKit | undefined {
  return styleKitsForCategory(slug, universe).find((k) => k.index === index);
}

export function styleKitByName(name: string): StyleKit | undefined {
  for (const kits of Object.values(PARENT_STYLE_KITS)) {
    const found = kits.find((k) => k.name === name);
    if (found) return found;
  }
  return undefined;
}

export function styleKitById(id: string): StyleKit | undefined {
  for (const kits of Object.values(PARENT_STYLE_KITS)) {
    const found = kits.find((k) => k.id === id);
    if (found) return found;
  }
  return undefined;
}

export function filterStyleKitsByMood(kits: StyleKit[], mood: StyleKitMoodFilter): StyleKit[] {
  if (mood === 'all') return kits;
  return kits.filter((k) => k.mood.includes(mood));
}

/** Compat creative engine — projection StyleKit → VariantPreset */
export function styleKitToVariantPreset(kit: StyleKit): VariantPresetProjection {
  return {
    index: kit.index,
    name: kit.name,
    label: kit.label,
    palette: {
      primary: kit.palette.primary,
      accent: kit.palette.accent,
      text: kit.palette.text,
    },
  };
}

export function variantPresetsFromStyleKits(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): VariantPresetProjection[] {
  return styleKitsForCategory(slug, universe).map(styleKitToVariantPreset);
}

export const STYLE_KIT_COUNT = 10;
export const STYLE_KIT_MOODS = ['elegant', 'festive', 'cultural', 'modern', 'intimate'] as const;
export type { VariantPresetProjection } from '@/lib/style-kits/types';
