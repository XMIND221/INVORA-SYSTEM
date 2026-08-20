import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { CREATIVE_CATEGORIES } from '@/lib/creative-categories';
import { EVENT_SUBCATEGORIES } from '@/lib/event-subcategories';
import { OFFICIAL_INVORA_CARD, officialCardAdaptHint } from '@/lib/invora-supports';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { StyleMood } from '@/lib/style-kits/types';

export type StyleBrief = {
  headline: string;
  subheadline: string;
  tagline: string;
  accentMoods: StyleMood[];
};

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

const SPECIAL_BRIEFS: Partial<Record<CreativeCategorySlug, Omit<StyleBrief, 'tagline'>>> = {
  ceremonie_religieuse: {
    headline: OFFICIAL_INVORA_CARD.title,
    subheadline: 'Signature visuelle unique pour votre cérémonie.',
    accentMoods: ['cultural', 'elegant', 'intimate'],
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
  return match?.description ?? officialCardAdaptHint();
}

export function styleBriefForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleBrief {
  const special = SPECIAL_BRIEFS[slug];
  const label = subcategoryLabel(slug, universe);
  const description = subcategoryDescription(slug, universe);

  if (special) {
    return { ...special, tagline: description };
  }

  return {
    headline: OFFICIAL_INVORA_CARD.title,
    subheadline: `Identité visuelle · ${label}`,
    tagline: description,
    accentMoods: CATEGORY_MOODS[slug] ?? DEFAULT_MOODS,
  };
}

/** @deprecated — une seule carte officielle, plus de liste de supports */
export function previewSupportsForUniverse(_universe?: MotherCardUniverse): string[] {
  return [OFFICIAL_INVORA_CARD.title];
}
