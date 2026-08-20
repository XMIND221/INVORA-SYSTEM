import type { CreativeCategorySlug } from '@/lib/creative-categories';
import {
  isSubcategoryInUniverse,
  subcategorySlugsForUniverse,
} from '@/lib/event-subcategories';
import { INVORA_V1 } from '@/lib/invora-v1';
import type { ExperienceUniverse } from '@/types/experience-create';

export const VENDRE_ONLY_SLUGS = subcategorySlugsForUniverse('vendre').filter(
  (slug) => !isSubcategoryInUniverse(slug, 'inviter'),
);

export function defaultBusinessUniverse(
  categorySlug: CreativeCategorySlug | '',
  explicit?: ExperienceUniverse,
): ExperienceUniverse {
  if (INVORA_V1.inviterOnly) return 'inviter';
  if (explicit) return explicit;
  if (!categorySlug) return 'inviter';
  const inInviter = isSubcategoryInUniverse(categorySlug, 'inviter');
  const inVendre = isSubcategoryInUniverse(categorySlug, 'vendre');
  if (inVendre && !inInviter) return 'vendre';
  if (inInviter && !inVendre) return 'inviter';
  return 'inviter';
}
export function isVendreUniverse(universe?: ExperienceUniverse): boolean {
  if (INVORA_V1.inviterOnly) return false;
  return universe === 'vendre';
}
