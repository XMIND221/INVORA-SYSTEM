import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

export type EventSubcategory = {
  id: string;
  slug: CreativeCategorySlug;
  label: string;
  description: string;
  image: string;
  universe: MotherCardUniverse;
  /** Intention métier — liste invités vs vente d'accès */
  intent: 'guest_list' | 'ticket_sales';
};

function sub(
  id: string,
  slug: CreativeCategorySlug,
  label: string,
  description: string,
  universe: MotherCardUniverse,
  image: string,
): EventSubcategory {
  return {
    id,
    slug,
    label,
    description,
    image,
    universe,
    intent: universe === 'vendre' ? 'ticket_sales' : 'guest_list',
  };
}

/** Sous-catégories par univers — INVITER et VENDRE ne sont pas des catégories. */
export const EVENT_SUBCATEGORIES: EventSubcategory[] = [
  // ─── UNIVERS INVITER ───
  sub('inv-mariage', 'mariage', 'Mariage', 'Liste d\'invités · cérémonie', 'inviter', IMG('photo-1661332306744-70f9ed1a7f40')),
  sub('inv-bapteme', 'bapteme', 'Baptême', 'Famille & proches', 'inviter', IMG('photo-1511795409834-ef04bbd61622')),
  sub('inv-fiancailles', 'fiancailles', 'Fiançailles', 'Célébration intime', 'inviter', IMG('photo-1522673607200-164d1b6f4867')),
  sub('inv-anniversaire', 'anniversaire', 'Anniversaire', 'Fête privée', 'inviter', IMG('photo-1530103862676-de8c9debad1d')),
  sub('inv-reunion-famille', 'reunion_familiale', 'Réunion familiale', 'Réunir les proches', 'inviter', IMG('photo-1511895426328-dc8714191300')),
  sub('inv-funerailles', 'funerailles', 'Funérailles / Hommage', 'Hommage & recueillement', 'inviter', IMG('photo-1478147427287-58f87a4359f5')),
  sub('inv-ceremonie', 'ceremonie_religieuse', 'Cérémonie religieuse', 'Rite & communauté', 'inviter', IMG('photo-1438236556833-9462d66c9703')),
  sub('inv-gala-prive', 'gala_prive', 'Gala privé', 'Soirée prestige sur invitation', 'inviter', IMG('photo-1519167758481-83f550bb49b5')),
  sub('inv-diner', 'diner_prive', 'Dîner privé', 'Table & convives', 'inviter', IMG('photo-1414235077428-338989a2e8c0')),
  sub('inv-cocktail', 'cocktail_prive', 'Cocktail privé', 'Réception intimiste', 'inviter', IMG('photo-1478147427287-58f87a4359f5')),
  sub('inv-reunion-privee', 'reunion_privee', 'Réunion privée', 'Rencontre fermée', 'inviter', IMG('photo-1556761175-b413da4baf72')),
  sub('inv-assemblee', 'assemblee_associative', 'Assemblée associative', 'Membres & invités', 'inviter', IMG('photo-1540575467063-178a50c2df87')),
  sub('inv-conference', 'conference', 'Conférence sur invitation', 'Liste d\'invités sélectionnés', 'inviter', IMG('photo-1540575467063-178a50c2df87')),
  sub('inv-seminaire', 'seminaire', 'Séminaire privé', 'Participants invités', 'inviter', IMG('photo-1524178232363-1fb2b075b655')),
  sub('inv-formation', 'formation', 'Formation', 'Apprenants sur invitation', 'inviter', IMG('photo-1524178232363-1fb2b075b655')),
  sub('inv-networking', 'networking', 'Networking', 'Contacts sélectionnés', 'inviter', IMG('photo-1511578314322-379afb476865')),
  sub('inv-gala', 'gala', 'Gala', 'Invités VIP & partenaires', 'inviter', IMG('photo-1519167758481-83f550bb49b5')),
  sub('inv-lancement', 'lancement', 'Lancement de produit', 'Invités presse & VIP', 'inviter', IMG('photo-1560472354-b33ff0c44a43')),
  sub('inv-entreprise', 'entreprise', 'Événement d\'entreprise', 'Collaborateurs & invités', 'inviter', IMG('photo-1556761175-b413da4baf72')),
  sub('inv-exposition', 'exposition', 'Exposition', 'Vernissage sur invitation', 'inviter', IMG('photo-1561214115-f2f134cc4912')),
  sub('inv-vip', 'rencontre_vip', 'Rencontre VIP', 'Accès ultra sélectif', 'inviter', IMG('photo-1511578314322-379afb476865')),
  sub('inv-lancement-prive', 'lancement_prive', 'Lancement privé', 'Reveal exclusif', 'inviter', IMG('photo-1560472354-b33ff0c44a43')),
  sub('inv-entreprise-prive', 'entreprise_prive', 'Événement d\'entreprise privé', 'Interne & invités', 'inviter', IMG('photo-1556761175-b413da4baf72')),

  // ─── UNIVERS VENDRE ───
  sub('ven-concert', 'concert', 'Concert', 'Billets · scène live', 'vendre', IMG('photo-1470229722913-7c0e2dbbafd3')),
  sub('ven-festival', 'festival', 'Festival', 'Pass multi-jours', 'vendre', IMG('photo-1459747756638-4f3f0e0b5b0b')),
  sub('ven-spectacle', 'spectacle', 'Spectacle', 'Places numérotées', 'vendre', IMG('photo-1507676184538-dba4b8845552')),
  sub('ven-match', 'match', 'Match', 'Billetterie sportive', 'vendre', IMG('photo-1461896836934-ffe607ba8211')),
  sub('ven-tournoi', 'tournoi', 'Tournoi', 'Compétition · accès payant', 'vendre', IMG('photo-1461896836934-ffe607ba8211')),
  sub('ven-exposition', 'exposition', 'Exposition', 'Entrée publique', 'vendre', IMG('photo-1561214115-f2f134cc4912')),
  sub('ven-salon', 'salon_professionnel', 'Salon professionnel', 'Badge visiteur & exposant', 'vendre', IMG('photo-1505373877841-8d25f79829a0')),
  sub('ven-foire', 'foire', 'Foire', 'Grand public · stands', 'vendre', IMG('photo-1505373877841-8d25f79829a0')),
  sub('ven-conference', 'conference', 'Conférence publique', 'Billets payants au public', 'vendre', IMG('photo-1540575467063-178a50c2df87')),
  sub('ven-seminaire', 'seminaire', 'Séminaire payant', 'Inscription & places', 'vendre', IMG('photo-1524178232363-1fb2b075b655')),
  sub('ven-formation', 'formation', 'Formation', 'Sessions payantes', 'vendre', IMG('photo-1524178232363-1fb2b075b655')),
  sub('ven-masterclass', 'masterclass', 'Masterclass', 'Places premium', 'vendre', IMG('photo-1524178232363-1fb2b075b655')),
  sub('ven-atelier', 'atelier', 'Atelier payant', 'Petit groupe · ticket', 'vendre', IMG('photo-1524178232363-1fb2b075b655')),
  sub('ven-networking', 'networking', 'Networking', 'Accès billetterie pro', 'vendre', IMG('photo-1511578314322-379afb476865')),
  sub('ven-showcase', 'showcase', 'Showcase', 'Découverte · billetterie', 'vendre', IMG('photo-1470229722913-7c0e2dbbafd3')),
  sub('ven-projection', 'projection', 'Projection', 'Séance · places limitées', 'vendre', IMG('photo-1489599849927-2ee91cede3ba')),
  sub('ven-soiree', 'soiree_payante', 'Soirée payante', 'Entrée & consommation', 'vendre', IMG('photo-1478147427287-58f87a4359f5')),
  sub('ven-culturel', 'evenement_culturel', 'Événement culturel', 'Accès grand public', 'vendre', IMG('photo-1459747756638-4f3f0e0b5b0b')),
  sub('ven-sport', 'sport', 'Événement sportif', 'Stade · capacité', 'vendre', IMG('photo-1461896836934-ffe607ba8211')),
  sub('ven-gala', 'gala', 'Gala', 'Places VIP & tables', 'vendre', IMG('photo-1519167758481-83f550bb49b5')),
  sub('ven-lancement', 'lancement', 'Lancement de produit', 'Billetterie reveal public', 'vendre', IMG('photo-1560472354-b33ff0c44a43')),
  sub('ven-entreprise', 'entreprise', 'Événement d\'entreprise', 'Salons & conventions payants', 'vendre', IMG('photo-1556761175-b413da4baf72')),
];

export function subcategoriesForUniverse(universe: MotherCardUniverse): EventSubcategory[] {
  return EVENT_SUBCATEGORIES.filter((s) => s.universe === universe);
}

export function isSubcategoryInUniverse(
  slug: CreativeCategorySlug,
  universe: MotherCardUniverse,
): boolean {
  return EVENT_SUBCATEGORIES.some((s) => s.slug === slug && s.universe === universe);
}

export function subcategorySlugsForUniverse(universe: MotherCardUniverse): CreativeCategorySlug[] {
  return [...new Set(subcategoriesForUniverse(universe).map((s) => s.slug))];
}

/** Slugs présents dans les deux univers (logiques différentes). */
export const SHARED_SUBCATEGORY_SLUGS: CreativeCategorySlug[] = [
  'conference',
  'seminaire',
  'formation',
  'networking',
  'gala',
  'lancement',
  'entreprise',
  'exposition',
];
