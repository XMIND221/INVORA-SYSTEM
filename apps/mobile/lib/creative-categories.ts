/** Sous-catégories d'événement — slug canonique (pas univers INVITER/VENDRE). */
export const CREATIVE_CATEGORIES = [
  { slug: 'mariage', label: 'Mariage' },
  { slug: 'bapteme', label: 'Baptême' },
  { slug: 'anniversaire', label: 'Anniversaire' },
  { slug: 'ceremonie_religieuse', label: 'Cérémonie religieuse' },
  { slug: 'gala_prive', label: 'Gala privé' },
  { slug: 'diner_prive', label: 'Dîner privé' },
  { slug: 'cocktail_prive', label: 'Cocktail privé' },
  { slug: 'conference', label: 'Conférence' },
  { slug: 'seminaire', label: 'Séminaire' },
  { slug: 'formation', label: 'Formation' },
  { slug: 'networking', label: 'Networking' },
  { slug: 'gala', label: 'Gala' },
  { slug: 'lancement', label: 'Lancement de produit' },
  { slug: 'entreprise', label: 'Événement d\'entreprise' },
  { slug: 'exposition', label: 'Exposition' },
  { slug: 'concert', label: 'Concert' },
  { slug: 'festival', label: 'Festival' },
  { slug: 'spectacle', label: 'Spectacle' },
  { slug: 'sport', label: 'Événement sportif' },
  { slug: 'foire', label: 'Foire' },
  { slug: 'showcase', label: 'Showcase' },
  { slug: 'projection', label: 'Projection' },
  { slug: 'soiree_payante', label: 'Soirée payante' },
  { slug: 'evenement_culturel', label: 'Événement culturel' },
] as const;

export type CreativeCategorySlug = (typeof CREATIVE_CATEGORIES)[number]['slug'];

/** Slugs retirés du catalogue — compat données historiques */
export const LEGACY_CATEGORY_SLUGS = [
  'fiancailles',
  'reunion_familiale',
  'funerailles',
  'reunion_privee',
  'assemblee_associative',
  'rencontre_vip',
  'lancement_prive',
  'entreprise_prive',
  'match',
  'tournoi',
  'salon_professionnel',
  'masterclass',
  'atelier',
  'soiree_privee',
  'experience_vip',
] as const;

export type LegacyCategorySlug = (typeof LEGACY_CATEGORY_SLUGS)[number];

const LEGACY_TO_CANONICAL: Partial<Record<LegacyCategorySlug, CreativeCategorySlug>> = {
  fiancailles: 'mariage',
  reunion_familiale: 'anniversaire',
  funerailles: 'ceremonie_religieuse',
  reunion_privee: 'entreprise',
  assemblee_associative: 'conference',
  rencontre_vip: 'gala_prive',
  lancement_prive: 'lancement',
  entreprise_prive: 'entreprise',
  match: 'sport',
  tournoi: 'sport',
  salon_professionnel: 'exposition',
  masterclass: 'formation',
  atelier: 'formation',
  soiree_privee: 'soiree_payante',
  experience_vip: 'gala_prive',
};

export function normalizeCategorySlug(slug: string): CreativeCategorySlug {
  const direct = CREATIVE_CATEGORIES.find((c) => c.slug === slug);
  if (direct) return direct.slug;
  const legacy = LEGACY_TO_CANONICAL[slug as LegacyCategorySlug];
  if (legacy) return legacy;
  return 'entreprise';
}

export function categorySlugFromLabel(label: string): CreativeCategorySlug {
  const found = CREATIVE_CATEGORIES.find(
    (c) => c.label.toLowerCase() === label.trim().toLowerCase(),
  );
  if (found) return found.slug;
  const normalized = label
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_');
  return normalizeCategorySlug(normalized);
}

export const KIT_ASSET_LABELS: Record<string, string> = {
  poster_a4: 'Affiche A4',
  poster_a3: 'Affiche A3',
  story_instagram: 'Story Instagram',
  post_instagram: 'Post Instagram',
  banner_facebook: 'Bannière Facebook',
  banner_whatsapp: 'Bannière WhatsApp',
  event_cover: 'Couverture événement',
  mobile_share_card: 'Carte partage mobile',
};
