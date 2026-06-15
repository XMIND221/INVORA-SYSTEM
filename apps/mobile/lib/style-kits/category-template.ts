import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { SHARED_UNIVERSE_SLUGS } from '@/lib/style-kits/catalog/invora-kit-catalogs';

export type ParentCategoryKey = CreativeCategorySlug;

export const SHARED_STYLE_SLUGS: CreativeCategorySlug[] = SHARED_UNIVERSE_SLUGS;

export function parentCategoryForStyleKit(slug: CreativeCategorySlug): ParentCategoryKey {
  return slug;
}

export function isInheritedSubcategory(_slug: CreativeCategorySlug): boolean {
  return false;
}

export function personalizationCacheKey(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): string {
  if (SHARED_STYLE_SLUGS.includes(slug)) {
    return `${slug}:${universe ?? 'inviter'}`;
  }
  return slug;
}

export function hashPersonalizationSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
