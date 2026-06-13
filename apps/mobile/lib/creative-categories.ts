/** Sous-catégories d'événement — slug canonique (pas univers INVITER/VENDRE). */
export const CREATIVE_CATEGORIES = [
  { slug: 'mariage', label: 'Mariage' },
  { slug: 'bapteme', label: 'Baptême' },
  { slug: 'fiancailles', label: 'Fiançailles' },
  { slug: 'anniversaire', label: 'Anniversaire' },
  { slug: 'reunion_familiale', label: 'Réunion familiale' },
  { slug: 'funerailles', label: 'Funérailles / Hommage' },
  { slug: 'ceremonie_religieuse', label: 'Cérémonie religieuse' },
  { slug: 'gala_prive', label: 'Gala privé' },
  { slug: 'diner_prive', label: 'Dîner privé' },
  { slug: 'cocktail_prive', label: 'Cocktail privé' },
  { slug: 'reunion_privee', label: 'Réunion privée' },
  { slug: 'assemblee_associative', label: 'Assemblée associative' },
  { slug: 'rencontre_vip', label: 'Rencontre VIP' },
  { slug: 'lancement_prive', label: 'Lancement privé' },
  { slug: 'entreprise_prive', label: 'Événement d\'entreprise privé' },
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
  { slug: 'match', label: 'Match' },
  { slug: 'tournoi', label: 'Tournoi' },
  { slug: 'salon_professionnel', label: 'Salon professionnel' },
  { slug: 'foire', label: 'Foire' },
  { slug: 'masterclass', label: 'Masterclass' },
  { slug: 'atelier', label: 'Atelier payant' },
  { slug: 'showcase', label: 'Showcase' },
  { slug: 'projection', label: 'Projection' },
  { slug: 'soiree_payante', label: 'Soirée payante' },
  { slug: 'evenement_culturel', label: 'Événement culturel' },
  { slug: 'sport', label: 'Événement sportif' },
  /** Legacy — fallback creative engine */
  { slug: 'soiree_privee', label: 'Soirée privée' },
  { slug: 'experience_vip', label: 'Expérience VIP' },
] as const;

export type CreativeCategorySlug = (typeof CREATIVE_CATEGORIES)[number]['slug'];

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
  const bySlug = CREATIVE_CATEGORIES.find((c) => c.slug === normalized);
  return bySlug?.slug ?? 'experience_vip';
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
