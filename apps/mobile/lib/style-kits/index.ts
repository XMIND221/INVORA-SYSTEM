import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { StyleKit, StyleKitMoodFilter, VariantPresetProjection } from '@/lib/style-kits/types';
import {
  invoraCatalogSlugs,
  invoraKitsForCategory,
} from '@/lib/style-kits/catalog/invora-kit-catalogs';
import { buildStyleKitsFromSignaturePack } from '@/lib/signature-studio/resolver';
import { personalizationCacheKey } from '@/lib/style-kits/category-template';

const kitCache = new Map<string, StyleKit[]>();

export function clearStyleKitCache(): void {
  kitCache.clear();
}

const INVORA_SLUGS = new Set(invoraCatalogSlugs());

export function styleKitsForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleKit[] {
  const cacheKey = personalizationCacheKey(slug, universe);
  const cached = kitCache.get(cacheKey);
  if (cached) return cached;

  if (INVORA_SLUGS.has(slug)) {
    const kits = invoraKitsForCategory(slug, universe);
    kitCache.set(cacheKey, kits);
    return kits;
  }

  const fallback = buildStyleKitsFromSignaturePack(slug, universe);
  kitCache.set(cacheKey, fallback);
  return fallback;
}

export { parentCategoryForStyleKit } from '@/lib/style-kits/category-template';

export function styleKitForCategory(
  slug: CreativeCategorySlug,
  index: number,
  universe?: MotherCardUniverse,
): StyleKit | undefined {
  return styleKitsForCategory(slug, universe).find((k) => k.index === index);
}

export function styleKitByName(name: string, slug?: CreativeCategorySlug): StyleKit | undefined {
  if (slug) {
    return styleKitsForCategory(slug).find((k) => k.name === name || k.invoraKitId === name);
  }
  for (const s of INVORA_SLUGS) {
    const found = styleKitsForCategory(s).find((k) => k.name === name || k.invoraKitId === name);
    if (found) return found;
  }
  return undefined;
}

export function styleKitById(id: string): StyleKit | undefined {
  for (const s of INVORA_SLUGS) {
    const found = styleKitsForCategory(s).find((k) => k.id === id || k.invoraKitId === id);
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
