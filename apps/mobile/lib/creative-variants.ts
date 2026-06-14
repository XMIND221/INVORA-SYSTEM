import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { variantPresetsFromStyleKits, type VariantPresetProjection } from '@/lib/style-kits';
import type { ExperienceUniverse } from '@/types/experience-create';

export type VariantPreset = VariantPresetProjection;

/** 10 Style Kits par sous-catégorie — personnalisés selon univers */
export function variantsForCategory(
  slug: CreativeCategorySlug,
  universe?: ExperienceUniverse,
): VariantPreset[] {
  return variantPresetsFromStyleKits(slug, universe);
}

export function variantPresetForIndex(
  slug: CreativeCategorySlug,
  index: number,
): VariantPreset | undefined {
  return variantsForCategory(slug).find((v) => v.index === index);
}
