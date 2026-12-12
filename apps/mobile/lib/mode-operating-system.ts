import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { EventHubPhase } from '@/lib/event-hub-os';
import type { HubSectionDef, HubSectionId } from '@/lib/event-os-hub-sections';
import { EVENT_OS_HUB_SECTIONS } from '@/lib/event-os-hub-sections';
import type { MotherCardUniverse } from '@/lib/mother-card';
import {
  catalogEntriesForUniverse,
  catalogSectionsForUniverse,
  isCatalogSlugForUniverse,
  subcategoryFamiliesForUniverse,
} from '@/lib/event-subcategory-families';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';

/** Slugs autorisés — create INVITER = familles V1 */
export const INVITER_CATEGORY_SLUGS: CreativeCategorySlug[] = [
  ...new Set(catalogEntriesForUniverse('inviter').map((s) => s.slug)),
];
export const VENDRE_CATEGORY_SLUGS: CreativeCategorySlug[] = [
  ...new Set(catalogEntriesForUniverse('vendre').map((s) => s.slug)),
];

export type OperatingStepDef = {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  actionLabel: string;
};

/** INVITER — enregistrer, puis distribuer accès invités & badges équipe */
export const INVITER_OPERATING_STEPS: OperatingStepDef[] = [
  {
    id: 'access_types',
    title: 'Configurer les accès',
    subtitle: 'Invité · VIP · Presse · Staff · Famille',
    route: 'mes-acces',
    actionLabel: 'Configurer les accès',
  },
  {
    id: 'guests',
    title: 'Ajouter les invités',
    subtitle: 'Nom · prénom · téléphone · WhatsApp · email',
    route: 'mes-acces',
    actionLabel: 'Enregistrer les invités',
  },
  {
    id: 'communicate',
    title: 'Distribution',
    subtitle: 'Invités enregistrés · accès · badges équipe · Mother Card',
    route: INVITER_DISTRIBUTION_ROUTE,
    actionLabel: 'Distribution',
  },
  {
    id: 'claim',
    title: 'Réclamations',
    subtitle: 'Les invités ouvrent le lien · code secret · passe nominatif généré',
    route: 'statistiques',
    actionLabel: 'Suivre les réclamations',
  },
  {
    id: 'event_day',
    title: 'Jour J',
    subtitle: 'Scanner · entrées · présents',
    route: 'jour-j',
    actionLabel: 'Ouvrir le Jour J',
  },
  {
    id: 'close',
    title: 'Clôture',
    subtitle: 'Statistiques · export · bilan',
    route: 'statistiques',
    actionLabel: 'Voir le bilan',
  },
];

/** VENDRE — billetterie publique via Mother Card */
export const VENDRE_OPERATING_STEPS: OperatingStepDef[] = [
  {
    id: 'ticket_types',
    title: 'Configurer les billets',
    subtitle: 'Standard · VIP · VVIP · Backstage · Loge · Presse · Staff',
    route: 'mes-acces',
    actionLabel: 'Configurer les billets',
  },
  {
    id: 'prices',
    title: 'Définir les prix',
    subtitle: 'Prix et stock par type de billet',
    route: 'mes-acces',
    actionLabel: 'Fixer les prix',
  },
  {
    id: 'publish',
    title: 'Publier la Mother Card',
    subtitle: 'QR Achat · lien billetterie · promotion publique',
    route: 'studio',
    actionLabel: 'Ouvrir Communication',
  },
  {
    id: 'sales',
    title: 'Activer les ventes',
    subtitle: 'Le public achète · billet numérique généré automatiquement',
    route: 'mes-acces',
    actionLabel: 'Suivre les ventes',
  },
  {
    id: 'revenue',
    title: 'Revenus',
    subtitle: 'Encaissements · billet vendus · reste à vendre',
    route: 'wallet',
    actionLabel: 'Voir les revenus',
  },
  {
    id: 'event_day',
    title: 'Jour J',
    subtitle: 'Scanner · contrôle des billets',
    route: 'jour-j',
    actionLabel: 'Ouvrir le Jour J',
  },
  {
    id: 'close',
    title: 'Clôture',
    subtitle: 'Rapport financier · statistiques',
    route: 'statistiques',
    actionLabel: 'Voir le bilan',
  },
];

const INVITER_HIDDEN_SECTIONS: HubSectionId[] = [
  'tickets',
  'revenue',
  'sales',
  'badges',
  'partners',
  'participants',
  'invitations',
  'invites',
  'pass',
  'supports',
];

const VENDRE_HIDDEN_SECTIONS: HubSectionId[] = [
  'invitations',
  'badges',
  'participants',
  'invites',
  'pass',
  'tickets',
  'sales',
  'partners',
  'supports',
];

const INVITER_SECTION_ORDER: HubSectionId[] = [
  'overview',
  'mes-acces',
  'broadcast',
  'plan-de-salle',
  'communication',
  'team',
  'scanner',
  'stats',
  'settings',
];

const VENDRE_SECTION_ORDER: HubSectionId[] = [
  'overview',
  'mes-acces',
  'broadcast',
  'plan-de-salle',
  'revenue',
  'communication',
  'team',
  'scanner',
  'stats',
  'settings',
];

export function operatingStepsForUniverse(universe: MotherCardUniverse): OperatingStepDef[] {
  return universe === 'vendre' ? VENDRE_OPERATING_STEPS : INVITER_OPERATING_STEPS;
}

export function categoriesForUniverse(universe: MotherCardUniverse) {
  return catalogEntriesForUniverse(universe);
}

export function categorySectionsForUniverse(universe: MotherCardUniverse) {
  return catalogSectionsForUniverse(universe);
}

export function categoryFamiliesForUniverse(universe: MotherCardUniverse) {
  return subcategoryFamiliesForUniverse(universe);
}

export function isCategoryAllowedForUniverse(
  slug: CreativeCategorySlug,
  universe: MotherCardUniverse,
): boolean {
  return isCatalogSlugForUniverse(slug, universe);
}

export function hubSectionsForUniverse(universe: MotherCardUniverse): HubSectionDef[] {
  const hidden = new Set(universe === 'vendre' ? VENDRE_HIDDEN_SECTIONS : INVITER_HIDDEN_SECTIONS);
  const order = universe === 'vendre' ? VENDRE_SECTION_ORDER : INVITER_SECTION_ORDER;
  const byId = new Map(EVENT_OS_HUB_SECTIONS.map((s) => [s.id, s]));
  return order
    .map((id) => byId.get(id))
    .filter((s): s is HubSectionDef => !!s && !hidden.has(s.id));
}

const HUB_ACTION_LABEL_OVERRIDES: Partial<
  Record<HubSectionId, Partial<Record<MotherCardUniverse, string>>>
> = {
  settings: {
    inviter: 'Modifier l\'événement',
    vendre: 'modifier l\'événement',
  },
  'mes-acces': {
    inviter: 'Mes accès',
    vendre: 'Mes accès',
  },
  sales: {
    vendre: 'Revenus',
  },
  revenue: {
    vendre: 'Revenus',
  },
  supports: {
    inviter: 'Aperçu supports',
    vendre: 'Aperçu supports',
  },
  communication: {
    inviter: 'Distribution',
    vendre: 'Communication',
  },
  scanner: {
    inviter: 'Jour J',
    vendre: 'Jour J',
  },
  invites: {
    inviter: 'Invités',
  },
  pass: {
    inviter: 'Distribution',
    vendre: 'Distribution',
  },
  participants: {
    inviter: 'Invités',
  },
  tickets: {
    vendre: 'Billets',
  },
  team: {
    inviter: 'Équipe',
    vendre: 'Équipe',
  },
  stats: {
    inviter: 'Statistiques',
    vendre: 'Statistiques',
  },
  partners: {
    inviter: 'Partenaires',
    vendre: 'Partenaires',
  },
};

const EVENT_DAY_GRID_PRIORITY: HubSectionId[] = ['scanner', 'mes-acces', 'broadcast'];

const GESTION_SECTION_IDS: Record<MotherCardUniverse, HubSectionId[]> = {
  inviter: ['mes-acces', 'broadcast', 'communication', 'team', 'scanner', 'stats', 'settings'],
  vendre: ['mes-acces', 'broadcast', 'revenue', 'communication', 'team', 'scanner', 'stats', 'settings'],
};

const OUTILS_SECTION_IDS: Record<MotherCardUniverse, HubSectionId[]> = {
  inviter: [],
  vendre: [],
};

export type HubGridSection = {
  title: string;
  items: HubSectionDef[];
};

export function hubGridSectionsForUniverse(
  universe: MotherCardUniverse,
  phase?: EventHubPhase,
): HubGridSection[] {
  const actions = hubActionsForGrid(universe, phase);
  const byId = new Map(actions.map((s) => [s.id, s]));
  const gestion = GESTION_SECTION_IDS[universe]
    .map((id) => byId.get(id))
    .filter((s): s is HubSectionDef => !!s);
  const outils = OUTILS_SECTION_IDS[universe]
    .map((id) => byId.get(id))
    .filter((s): s is HubSectionDef => !!s);
  return [
    { title: 'Hub', items: gestion },
    ...(outils.length > 0 ? [{ title: 'Outils', items: outils }] : []),
  ].filter((section) => section.items.length > 0);
}

export function hubActionLabel(section: HubSectionDef, universe: MotherCardUniverse): string {
  return HUB_ACTION_LABEL_OVERRIDES[section.id]?.[universe] ?? section.label;
}

export function hubActionsForGrid(
  universe: MotherCardUniverse,
  phase?: EventHubPhase,
): HubSectionDef[] {
  const sections = hubSectionsForUniverse(universe)
    .filter((s) => s.id !== 'overview')
    .map((s) => ({ ...s, label: hubActionLabel(s, universe) }));

  if (phase !== 'event_day') return sections;

  const priority = new Set(EVENT_DAY_GRID_PRIORITY);
  const front = EVENT_DAY_GRID_PRIORITY.map((id) => sections.find((s) => s.id === id)).filter(
    (s): s is HubSectionDef => !!s,
  );
  const rest = sections.filter((s) => !priority.has(s.id));
  return [...front, ...rest];
}

export function hubModuleRouteForUniverse(
  route: string,
  universe: MotherCardUniverse,
): string | null {
  if (route === 'mes-acces') return 'mes-acces';
  if (universe === 'inviter' && (route === 'billets' || route === 'wallet' || route === 'partenaires')) return null;
  if (universe === 'vendre' && route === 'invitations') return null;
  return route;
}

export function canonicalHubRedirect(
  route: string,
  universe: MotherCardUniverse,
): string | null {
  /** Portes / pages Organisation legacy — hors hub Mother Card live. */
  if (route === 'preparer' || route === 'supports' || route === 'partenaires') {
    return '';
  }
  if (route === 'collaborateurs') return 'parametres';
  if (route === 'badges') return 'equipe';
  if (route === 'scanner-share' || route === 'activite') return 'jour-j';
  if (universe === 'inviter') {
    if (route === 'invitations' || route === 'pass-digitaux' || route === 'studio') {
      return INVITER_DISTRIBUTION_ROUTE;
    }
    if (route === 'billets' || route === 'wallet') return 'mes-acces';
  } else {
    /** VENDRE : billetterie = /billets (pas le hub Accès INVITER). */
    if (route === 'mes-acces' || route === 'invitations' || route === 'pass-digitaux') {
      return 'billets';
    }
  }
  if (route === 'participants') return universe === 'vendre' ? 'billets' : 'mes-acces';
  return null;
}

export function isHubRouteAllowedForUniverse(
  route: string,
  universe: MotherCardUniverse,
): boolean {
  return hubModuleRouteForUniverse(route, universe) !== null;
}
