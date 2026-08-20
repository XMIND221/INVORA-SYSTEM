import { normalizeCategorySlug, type CreativeCategorySlug } from '@/lib/creative-categories';
import type { ExperienceUniverse } from '@/types/experience-create';
import type { EssenceCardVariantId } from './types';

/** Sous-catégories Mother Card canoniques (15). */
export const INVITER_MOTHER_CARD_SLUGS = [
  'mariage',
  'bapteme',
  'anniversaire',
  'ceremonie_religieuse',
  'gala_prive',
  'conference',
  'entreprise',
] as const;

export const VENDRE_MOTHER_CARD_SLUGS = [
  'concert',
  'spectacle',
  'festival',
  'showcase',
  'gala',
  'sport',
  'foire',
  'evenement_culturel',
] as const;

const SLUG_TO_VARIANT: Partial<Record<CreativeCategorySlug, EssenceCardVariantId>> = {
  mariage: 'mariage',
  bapteme: 'bapteme',
  anniversaire: 'anniversaire',
  ceremonie_religieuse: 'religieux',
  gala_prive: 'gala_prive',
  diner_prive: 'gala_prive',
  cocktail_prive: 'gala_prive',
  conference: 'business',
  seminaire: 'business',
  formation: 'business',
  networking: 'business',
  lancement: 'business',
  entreprise: 'entreprise',
  concert: 'concert',
  spectacle: 'spectacle',
  festival: 'festival',
  showcase: 'showcase',
  gala: 'gala',
  sport: 'sport',
  foire: 'foire',
  evenement_culturel: 'culturel',
  projection: 'culturel',
  exposition: 'foire',
  soiree_payante: 'gala',
};

/** Résout la Mother Card dédiée pour une sous-catégorie. */
export function essenceVariantForCategory(
  slug: CreativeCategorySlug | string,
  universe: ExperienceUniverse = 'inviter',
): EssenceCardVariantId {
  const normalized = normalizeCategorySlug(slug) as CreativeCategorySlug;
  const mapped = SLUG_TO_VARIANT[normalized];
  if (mapped) {
    if (normalized === 'gala' && universe === 'inviter') return 'gala_prive';
    return mapped;
  }
  return universe === 'vendre' ? 'concert' : 'entreprise';
}

export function essenceVariantForCategorySlug(slug: string, universe?: ExperienceUniverse) {
  return essenceVariantForCategory(slug, universe ?? 'inviter');
}
