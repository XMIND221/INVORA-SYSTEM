import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { CREATIVE_CATEGORIES } from '@/lib/creative-categories';
import { EVENT_SUBCATEGORIES } from '@/lib/event-subcategories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { SupportKind } from '@/lib/support-formats';
import type { StyleMood } from '@/lib/style-kits/types';

export type StyleBrief = {
  headline: string;
  subheadline: string;
  previewSupports: SupportKind[];
  accentMoods: StyleMood[];
};

const INVITER_SUPPORTS: SupportKind[] = ['affiche', 'invitation', 'digital'];
const VENDRE_SUPPORTS: SupportKind[] = ['affiche', 'billet', 'story'];

const DEFAULT_MOODS: StyleMood[] = ['modern', 'elegant', 'festive'];

const CATEGORY_MOODS: Partial<Record<CreativeCategorySlug, StyleMood[]>> = {
  mariage: ['elegant', 'intimate', 'cultural'],
  bapteme: ['intimate', 'elegant', 'cultural'],
  anniversaire: ['festive', 'modern', 'elegant'],
  ceremonie_religieuse: ['cultural', 'elegant', 'intimate'],
  gala_prive: ['elegant', 'festive', 'modern'],
  diner_prive: ['elegant', 'intimate', 'modern'],
  cocktail_prive: ['festive', 'elegant', 'intimate'],
  conference: ['modern', 'elegant', 'festive'],
  seminaire: ['modern', 'elegant', 'intimate'],
  formation: ['modern', 'elegant', 'intimate'],
  networking: ['modern', 'elegant', 'festive'],
  gala: ['elegant', 'festive', 'cultural'],
  lancement: ['modern', 'festive', 'elegant'],
  entreprise: ['modern', 'elegant', 'festive'],
  exposition: ['modern', 'elegant', 'cultural'],
  concert: ['festive', 'modern', 'cultural'],
  festival: ['festive', 'modern', 'cultural'],
  spectacle: ['festive', 'elegant', 'cultural'],
  sport: ['festive', 'modern', 'elegant'],
  foire: ['festive', 'cultural', 'modern'],
  showcase: ['festive', 'modern', 'elegant'],
  projection: ['modern', 'elegant', 'intimate'],
  soiree_payante: ['festive', 'elegant', 'modern'],
  evenement_culturel: ['cultural', 'festive', 'modern'],
};

const SPECIAL_BRIEFS: Partial<Record<CreativeCategorySlug, Omit<StyleBrief, 'previewSupports'>>> = {
  ceremonie_religieuse: {
    headline: 'Identité pour votre cérémonie',
    subheadline: 'Rite, communauté et sacré.',
    accentMoods: ['cultural', 'elegant', 'intimate'],
  },
  foire: {
    headline: 'Identité pour votre foire',
    subheadline: 'Fête communautaire · stands et convivialité.',
    accentMoods: ['festive', 'cultural', 'modern'],
  },
};

function subcategoryLabel(slug: CreativeCategorySlug, universe?: MotherCardUniverse): string {
  const match = universe
    ? EVENT_SUBCATEGORIES.find((s) => s.slug === slug && s.universe === universe)
    : EVENT_SUBCATEGORIES.find((s) => s.slug === slug);
  if (match) return match.label;
  const cat = CREATIVE_CATEGORIES.find((c) => c.slug === slug);
  return cat?.label ?? slug.replace(/_/g, ' ');
}

function subcategoryDescription(slug: CreativeCategorySlug, universe?: MotherCardUniverse): string {
  const match = universe
    ? EVENT_SUBCATEGORIES.find((s) => s.slug === slug && s.universe === universe)
    : EVENT_SUBCATEGORIES.find((s) => s.slug === slug);
  return match?.description ?? 'Identité visuelle sur mesure pour votre événement.';
}

export function styleBriefForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleBrief {
  const special = SPECIAL_BRIEFS[slug];
  const previewSupports = universe === 'vendre' ? VENDRE_SUPPORTS : INVITER_SUPPORTS;
  const label = subcategoryLabel(slug, universe);
  const description = subcategoryDescription(slug, universe);

  if (special) {
    return { ...special, previewSupports };
  }

  return {
    headline: `Identité pour ${label}`,
    subheadline: description,
    previewSupports,
    accentMoods: CATEGORY_MOODS[slug] ?? DEFAULT_MOODS,
  };
}

export function previewSupportsForUniverse(universe?: MotherCardUniverse): SupportKind[] {
  return universe === 'vendre' ? VENDRE_SUPPORTS : INVITER_SUPPORTS;
}
