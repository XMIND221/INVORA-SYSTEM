import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { CREATIVE_CATEGORIES } from '@/lib/creative-categories';
import { EVENT_SUBCATEGORIES } from '@/lib/event-subcategories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { SupportKind } from '@/lib/support-formats';
import type { StyleMood } from '@/lib/style-kits/types';
import {
  hashPersonalizationSeed,
  parentCategoryForStyleKit,
  personalizationCacheKey,
  type ParentCategoryKey,
} from '@/lib/style-kits/category-template';

export type BrandingDirection = {
  id: string;
  label: string;
  tagline: string;
  kitIndices: number[];
};

export type StyleBrief = {
  headline: string;
  subheadline: string;
  directions: BrandingDirection[];
  previewSupports: SupportKind[];
  accentMoods: StyleMood[];
};

const INVITER_SUPPORTS: SupportKind[] = ['affiche', 'invitation', 'digital'];
const VENDRE_SUPPORTS: SupportKind[] = ['affiche', 'billet', 'story'];

const PARENT_DIRECTION_BLUEPRINTS: Record<
  ParentCategoryKey,
  [BrandingDirection, BrandingDirection, BrandingDirection]
> = {
  mariage: [
    { id: 'timeless', label: 'Intemporel', tagline: 'Or, serif, cérémonie majestueuse', kitIndices: [1, 2, 5, 6] },
    { id: 'modern', label: 'Moderne', tagline: 'Grille suisse, minimal chic', kitIndices: [3, 9, 10] },
    { id: 'heritage', label: 'Culture & prestige', tagline: 'Kente, héritage, fierté', kitIndices: [4, 7, 8] },
  ],
  bapteme: [
    { id: 'douceur', label: 'Douceur & famille', tagline: 'Pastels, script tendre', kitIndices: [1, 2, 7, 9] },
    { id: 'joie', label: 'Joie & célébration', tagline: 'Couleurs vives, fête douce', kitIndices: [4, 10, 8] },
    { id: 'tradition', label: 'Tradition & sacré', tagline: 'Or, héritage, cérémonie', kitIndices: [3, 5, 6] },
  ],
  anniversaire: [
    { id: 'festif', label: 'Festif & néon', tagline: 'Énergie, fête, impact', kitIndices: [1, 3, 10] },
    { id: 'chic', label: 'Chic & premium', tagline: 'Or noir, milestone VIP', kitIndices: [2, 5, 9] },
    { id: 'fun', label: 'Fun & pop', tagline: 'Couleurs pop, joie partagée', kitIndices: [4, 7, 8] },
  ],
  conference: [
    { id: 'corporate', label: 'Corporate', tagline: 'Crédibilité, clarté, confiance', kitIndices: [1, 3, 9] },
    { id: 'stage', label: 'Scène & keynote', tagline: 'Impact, typographie forte', kitIndices: [2, 6, 10] },
    { id: 'network', label: 'Réseau & échange', tagline: 'Connexion, modernité', kitIndices: [4, 5, 7] },
  ],
  formation: [
    { id: 'learn', label: 'Apprentissage', tagline: 'Clarté pédagogique, focus', kitIndices: [1, 4, 7] },
    { id: 'workshop', label: 'Atelier & pratique', tagline: 'Dynamique, participatif', kitIndices: [2, 5, 8] },
    { id: 'certify', label: 'Certification', tagline: 'Premium, crédibilité pro', kitIndices: [3, 6, 9] },
  ],
  concert: [
    { id: 'stage', label: 'Scène live', tagline: 'Néon, bold, adrénaline', kitIndices: [1, 6, 10] },
    { id: 'premium', label: 'Premium & VIP', tagline: 'Noir luxe, exclusivité', kitIndices: [2, 5, 9] },
    { id: 'roots', label: 'Culture & afro', tagline: 'Kente, chaleur locale', kitIndices: [3, 7, 8] },
  ],
  festival: [
    { id: 'energy', label: 'Énergie totale', tagline: 'Néon, grain, foule', kitIndices: [1, 4, 10] },
    { id: 'premium', label: 'Premium pass', tagline: 'Luxe nocturne', kitIndices: [2, 5, 9] },
    { id: 'roots', label: 'Racines & culture', tagline: 'Afro, authenticité', kitIndices: [3, 6, 7] },
  ],
  networking: [
    { id: 'connect', label: 'Connexion pro', tagline: 'Or discret, confiance', kitIndices: [1, 2, 5] },
    { id: 'modern', label: 'Modern meetup', tagline: 'Grille, clarté', kitIndices: [3, 4, 9] },
    { id: 'vip', label: 'VIP & partners', tagline: 'Exclusivité, impact', kitIndices: [6, 7, 10] },
  ],
  gala: [
    { id: 'blacktie', label: 'Black tie', tagline: 'Gala nocturne, or', kitIndices: [1, 2, 5] },
    { id: 'crystal', label: 'Cristal & luxe', tagline: 'Prisme, féerie', kitIndices: [6, 8, 9] },
    { id: 'culture', label: 'Prestige culturel', tagline: 'Héritage, fierté', kitIndices: [4, 7, 10] },
  ],
  entreprise: [
    { id: 'brand', label: 'Marque employeur', tagline: 'Corporate premium', kitIndices: [1, 2, 6] },
    { id: 'launch', label: 'Lancement & reveal', tagline: 'Impact, innovation', kitIndices: [3, 7, 10] },
    { id: 'summit', label: 'Summit & leaders', tagline: 'Autorité, confiance', kitIndices: [4, 5, 9] },
  ],
  exposition: [
    { id: 'gallery', label: 'Galerie blanche', tagline: 'Minimal, art respire', kitIndices: [1, 2, 6] },
    { id: 'vernissage', label: 'Vernissage', tagline: 'Noir, contrastes', kitIndices: [3, 5, 9] },
    { id: 'salon', label: 'Salon & pro', tagline: 'Badge, ticket, stands', kitIndices: [4, 7, 10] },
  ],
  sport: [
    { id: 'stadium', label: 'Stade & match', tagline: 'Énergie, pelouse, foule', kitIndices: [1, 6, 10] },
    { id: 'champion', label: 'Champion', tagline: 'Or, victoire, podium', kitIndices: [2, 5, 9] },
    { id: 'urban', label: 'Urban & extreme', tagline: 'Street, intensité', kitIndices: [4, 7, 8] },
  ],
  soiree_privee: [
    { id: 'night', label: 'Nuit premium', tagline: 'Néon, club, exclusif', kitIndices: [1, 4, 8] },
    { id: 'elegant', label: 'Élégance', tagline: 'Or, serif, chic', kitIndices: [2, 5, 9] },
    { id: 'vibe', label: 'Ambiance', tagline: 'Chaleur, culture', kitIndices: [3, 6, 7] },
  ],
  experience_vip: [
    { id: 'exclusive', label: 'Ultra exclusif', tagline: 'Luxe discret, rareté', kitIndices: [1, 2, 5] },
    { id: 'modern', label: 'Moderne VIP', tagline: 'Futur, clarté', kitIndices: [3, 6, 9] },
    { id: 'cultural', label: 'Prestige culturel', tagline: 'Or, héritage', kitIndices: [4, 7, 10] },
  ],
};

const PARENT_MOODS: Record<ParentCategoryKey, StyleMood[]> = {
  mariage: ['elegant', 'intimate', 'cultural'],
  bapteme: ['intimate', 'elegant', 'cultural'],
  anniversaire: ['festive', 'modern', 'elegant'],
  conference: ['modern', 'elegant', 'festive'],
  formation: ['modern', 'elegant', 'intimate'],
  concert: ['festive', 'modern', 'cultural'],
  festival: ['festive', 'modern', 'cultural'],
  networking: ['modern', 'elegant', 'festive'],
  gala: ['elegant', 'festive', 'cultural'],
  entreprise: ['modern', 'elegant', 'festive'],
  exposition: ['modern', 'elegant', 'cultural'],
  sport: ['festive', 'modern', 'elegant'],
  soiree_privee: ['festive', 'elegant', 'modern'],
  experience_vip: ['elegant', 'modern', 'intimate'],
};

const SPECIAL_BRIEFS: Partial<Record<CreativeCategorySlug, Omit<StyleBrief, 'previewSupports'>>> = {
  funerailles: {
    headline: 'Identité pour votre hommage',
    subheadline: 'Recueillement et dignité — jamais festif.',
    directions: [
      { id: 'recueil', label: 'Recueillement', tagline: 'Silence, gris profond', kitIndices: [1, 4, 6, 8] },
      { id: 'lumiere', label: 'Lumière & mémoire', tagline: 'Or discret, permanence', kitIndices: [2, 5, 9] },
      { id: 'nature', label: 'Nature & paix', tagline: 'Floral apaisant', kitIndices: [3, 7, 10] },
    ],
    accentMoods: ['intimate', 'elegant'],
  },
  ceremonie_religieuse: {
    headline: 'Identité pour votre cérémonie',
    subheadline: 'Rite, communauté et sacré.',
    directions: [
      { id: 'sacre', label: 'Sacré classique', tagline: 'Or liturgique', kitIndices: [1, 2, 3, 9] },
      { id: 'communaute', label: 'Communauté', tagline: 'Rassemblement', kitIndices: [5, 6, 10] },
      { id: 'contemporain', label: 'Contemporain', tagline: 'Vitrail, clarté', kitIndices: [4, 7, 8] },
    ],
    accentMoods: ['cultural', 'elegant', 'intimate'],
  },
};

function rotateIndices(indices: number[], offset: number): number[] {
  return indices.map((i) => ((i - 1 + offset) % 10) + 1);
}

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

function buildDirections(
  slug: CreativeCategorySlug,
  parent: ParentCategoryKey,
  universe?: MotherCardUniverse,
): BrandingDirection[] {
  const seed = hashPersonalizationSeed(personalizationCacheKey(slug, universe));
  const offset = seed % 10;
  const blueprint = PARENT_DIRECTION_BLUEPRINTS[parent];

  return blueprint.map((dir, i) => ({
    ...dir,
    id: `${dir.id}-${slug.slice(0, 6)}`,
    kitIndices: rotateIndices(dir.kitIndices, (offset + i * 2) % 10),
  }));
}

export function styleBriefForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): StyleBrief {
  const special = SPECIAL_BRIEFS[slug];
  const previewSupports = universe === 'vendre' ? VENDRE_SUPPORTS : INVITER_SUPPORTS;
  const label = subcategoryLabel(slug, universe);
  const description = subcategoryDescription(slug, universe);
  const parent = parentCategoryForStyleKit(slug);

  if (special) {
    return { ...special, previewSupports };
  }

  return {
    headline: `Identité pour ${label}`,
    subheadline: description,
    directions: buildDirections(slug, parent, universe),
    previewSupports,
    accentMoods: PARENT_MOODS[parent],
  };
}

export function previewSupportsForUniverse(universe?: MotherCardUniverse): SupportKind[] {
  return universe === 'vendre' ? VENDRE_SUPPORTS : INVITER_SUPPORTS;
}
