/**
 * Catalogue large / legacy (VENDRE + anciens slugs).
 * Le create INVITER V1 lit `invora-v1-families` via `catalogEntriesForUniverse`.
 * Ne pas ajouter de types create ici — ils n'apparaissent pas dans le picker.
 */
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

export type SubcategoryGroupId =
  | 'famille_ceremonies'
  | 'business_pro'
  | 'culture_divertissement'
  | 'sport'
  | 'grand_public';

export const SUBCATEGORY_GROUP_LABELS: Record<SubcategoryGroupId, string> = {
  famille_ceremonies: 'Famille & Célébrations',
  business_pro: 'Business & Professionnel',
  culture_divertissement: 'Culture & Divertissement',
  sport: 'Sport',
  grand_public: 'Grand Public & Billetterie',
};

const GROUP_ORDER: Record<MotherCardUniverse, SubcategoryGroupId[]> = {
  inviter: ['famille_ceremonies', 'business_pro'],
  vendre: ['culture_divertissement', 'sport', 'grand_public', 'business_pro'],
};

export type EventSubcategory = {
  id: string;
  slug: CreativeCategorySlug;
  label: string;
  description: string;
  image: string;
  universe: MotherCardUniverse;
  groupId: SubcategoryGroupId;
  /** Intention métier — liste invités vs vente d'accès */
  intent: 'guest_list' | 'ticket_sales';
};

function sub(
  id: string,
  slug: CreativeCategorySlug,
  label: string,
  description: string,
  universe: MotherCardUniverse,
  groupId: SubcategoryGroupId,
  image: string,
): EventSubcategory {
  return {
    id,
    slug,
    label,
    description,
    image,
    universe,
    groupId,
    intent: universe === 'vendre' ? 'ticket_sales' : 'guest_list',
  };
}

/** Sous-catégories par univers — INVITER et VENDRE ne sont pas des catégories. */
export const EVENT_SUBCATEGORIES: EventSubcategory[] = [
  // ─── INVITER · Famille & Cérémonies ───
  sub(
    'inv-mariage',
    'mariage',
    'Mariage',
    'Liste d\'invités · cérémonie',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1661332306744-70f9ed1a7f40'),
  ),
  sub(
    'inv-bapteme',
    'bapteme',
    'Baptême',
    'Famille & proches',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1511795409834-ef04bbd61622'),
  ),
  sub(
    'inv-anniversaire',
    'anniversaire',
    'Anniversaire',
    'Fête privée',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1530103862676-de8c9debad1d'),
  ),
  sub(
    'inv-ceremonie',
    'ceremonie_religieuse',
    'Cérémonie religieuse',
    'Rite & communauté',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1438236556833-9462d66c9703'),
  ),
  sub(
    'inv-diner',
    'diner_prive',
    'Dîner privé',
    'Table & convives',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1414235077428-338989a2e8c0'),
  ),
  sub(
    'inv-cocktail',
    'cocktail_prive',
    'Cocktail privé',
    'Réception intimiste',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1478147427287-58f87a4359f5'),
  ),
  sub(
    'inv-gala-prive',
    'gala_prive',
    'Gala privé',
    'Soirée prestige sur invitation',
    'inviter',
    'famille_ceremonies',
    IMG('photo-1519167758481-83f550bb49b5'),
  ),

  // ─── INVITER · Business & Professionnel ───
  sub(
    'inv-conference',
    'conference',
    'Conférence sur invitation',
    'Liste d\'invités sélectionnés',
    'inviter',
    'business_pro',
    IMG('photo-1540575467063-178a50c2df87'),
  ),
  sub(
    'inv-seminaire',
    'seminaire',
    'Séminaire privé',
    'Participants invités',
    'inviter',
    'business_pro',
    IMG('photo-1524178232363-1fb2b075b655'),
  ),
  sub(
    'inv-formation',
    'formation',
    'Formation',
    'Apprenants sur invitation',
    'inviter',
    'business_pro',
    IMG('photo-1524178232363-1fb2b075b655'),
  ),
  sub(
    'inv-networking',
    'networking',
    'Networking',
    'Contacts sélectionnés',
    'inviter',
    'business_pro',
    IMG('photo-1511578314322-379afb476865'),
  ),
  sub(
    'inv-lancement',
    'lancement',
    'Lancement de produit',
    'Invités presse & VIP',
    'inviter',
    'business_pro',
    IMG('photo-1560472354-b33ff0c44a43'),
  ),
  sub(
    'inv-entreprise',
    'entreprise',
    'Événement d\'entreprise',
    'Collaborateurs & invités',
    'inviter',
    'business_pro',
    IMG('photo-1556761175-b413da4baf72'),
  ),
  sub(
    'inv-gala',
    'gala',
    'Gala',
    'Invités VIP & partenaires',
    'inviter',
    'business_pro',
    IMG('photo-1519167758481-83f550bb49b5'),
  ),

  // ─── VENDRE · Culture & Divertissement ───
  sub(
    'ven-concert',
    'concert',
    'Concert',
    'Billets · scène live',
    'vendre',
    'culture_divertissement',
    IMG('photo-1470229722913-7c0e2dbbafd3'),
  ),
  sub(
    'ven-festival',
    'festival',
    'Festival',
    'Pass multi-jours',
    'vendre',
    'culture_divertissement',
    IMG('photo-1459747756638-4f3f0e0b5b0b'),
  ),
  sub(
    'ven-spectacle',
    'spectacle',
    'Spectacle',
    'Places numérotées',
    'vendre',
    'culture_divertissement',
    IMG('photo-1507676184538-dba4b8845552'),
  ),
  sub(
    'ven-showcase',
    'showcase',
    'Showcase',
    'Découverte · billetterie',
    'vendre',
    'culture_divertissement',
    IMG('photo-1470229722913-7c0e2dbbafd3'),
  ),
  sub(
    'ven-projection',
    'projection',
    'Projection',
    'Séance · places limitées',
    'vendre',
    'culture_divertissement',
    IMG('photo-1489599849927-2ee91cede3ba'),
  ),
  sub(
    'ven-culturel',
    'evenement_culturel',
    'Événement culturel',
    'Accès grand public',
    'vendre',
    'culture_divertissement',
    IMG('photo-1459747756638-4f3f0e0b5b0b'),
  ),

  // ─── VENDRE · Sport ───
  sub(
    'ven-sport',
    'sport',
    'Événement sportif',
    'Stade · capacité',
    'vendre',
    'sport',
    IMG('photo-1461896836934-ffe607ba8211'),
  ),

  // ─── VENDRE · Grand Public & Billetterie ───
  sub(
    'ven-foire',
    'foire',
    'Foire',
    'Exposants · grand public',
    'vendre',
    'grand_public',
    IMG('photo-1556761175-b413da4baf72'),
  ),
  sub(
    'ven-gala',
    'gala',
    'Gala',
    'Places VIP & tables',
    'vendre',
    'grand_public',
    IMG('photo-1519167758481-83f550bb49b5'),
  ),
  sub(
    'ven-soiree',
    'soiree_payante',
    'Soirée payante',
    'Entrée & consommation',
    'vendre',
    'grand_public',
    IMG('photo-1478147427287-58f87a4359f5'),
  ),

  // ─── VENDRE · Business & Professionnel ───
  sub(
    'ven-conference',
    'conference',
    'Conférence publique',
    'Billets payants au public',
    'vendre',
    'business_pro',
    IMG('photo-1540575467063-178a50c2df87'),
  ),
  sub(
    'ven-formation',
    'formation',
    'Formation',
    'Sessions payantes',
    'vendre',
    'business_pro',
    IMG('photo-1524178232363-1fb2b075b655'),
  ),
  sub(
    'ven-networking',
    'networking',
    'Networking',
    'Accès billetterie pro',
    'vendre',
    'business_pro',
    IMG('photo-1511578314322-379afb476865'),
  ),
  sub(
    'ven-lancement',
    'lancement',
    'Lancement de produit',
    'Billetterie reveal public',
    'vendre',
    'business_pro',
    IMG('photo-1560472354-b33ff0c44a43'),
  ),
  sub(
    'ven-entreprise',
    'entreprise',
    'Événement d\'entreprise',
    'Salons & conventions payants',
    'vendre',
    'business_pro',
    IMG('photo-1556761175-b413da4baf72'),
  ),
];

export type SubcategorySection = {
  groupId: SubcategoryGroupId;
  title: string;
  data: EventSubcategory[];
};

export function subcategoriesForUniverse(universe: MotherCardUniverse): EventSubcategory[] {
  return EVENT_SUBCATEGORIES.filter((s) => s.universe === universe);
}

export function subcategorySectionsForUniverse(universe: MotherCardUniverse): SubcategorySection[] {
  const items = subcategoriesForUniverse(universe);
  return GROUP_ORDER[universe]
    .map((groupId) => ({
      groupId,
      title: SUBCATEGORY_GROUP_LABELS[groupId],
      data: items.filter((s) => s.groupId === groupId),
    }))
    .filter((section) => section.data.length > 0);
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
  'formation',
  'networking',
  'gala',
  'lancement',
  'entreprise',
];
