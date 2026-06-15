import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { EventHubPhase } from '@/lib/event-hub-os';
import type { HubSectionDef, HubSectionId } from '@/lib/event-os-hub-sections';
import { EVENT_OS_HUB_SECTIONS } from '@/lib/event-os-hub-sections';
import type { MotherCardUniverse } from '@/lib/mother-card';
import {
  isSubcategoryInUniverse,
  subcategoriesForUniverse,
  subcategorySlugsForUniverse,
} from '@/lib/event-subcategories';

/** Slugs autorisés par univers — dérivés des sous-catégories */
export const INVITER_CATEGORY_SLUGS: CreativeCategorySlug[] = subcategorySlugsForUniverse('inviter');
export const VENDRE_CATEGORY_SLUGS: CreativeCategorySlug[] = subcategorySlugsForUniverse('vendre');

export type OperatingStepDef = {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  actionLabel: string;
};

/** INVITER — distribuer des invitations, pas vendre */
export const INVITER_OPERATING_STEPS: OperatingStepDef[] = [
  {
    id: 'access_types',
    title: 'Créer les types d\'accès',
    subtitle: 'Famille, VIP, Standard, Presse, Staff, Sécurité…',
    route: 'invitations',
    actionLabel: 'Créer les accès',
  },
  {
    id: 'quantities',
    title: 'Choisir les quantités',
    subtitle: 'Ex. 50 VIP · 200 Standard · 20 Presse',
    route: 'invitations',
    actionLabel: 'Définir les quantités',
  },
  {
    id: 'guests',
    title: 'Ajouter les invités',
    subtitle: 'Manuel, CSV, contacts — vous choisissez qui entre',
    route: 'invites',
    actionLabel: 'Ajouter des invités',
  },
  {
    id: 'assign',
    title: 'Assignation automatique',
    subtitle: 'INVORA propose VIP, Standard… selon les quotas',
    route: 'invitations',
    actionLabel: 'Assigner les accès',
  },
  {
    id: 'distribute',
    title: 'Distribution',
    subtitle: 'WhatsApp, SMS, email, lien privé, QR privé',
    route: 'pass-digitaux',
    actionLabel: 'Distribuer',
  },
  {
    id: 'track',
    title: 'Suivi',
    subtitle: 'Envoyés, ouverts, confirmés, refusés, scannés',
    route: 'statistiques',
    actionLabel: 'Voir le bilan',
  },
  {
    id: 'event_day',
    title: 'Jour J',
    subtitle: 'Scanner, entrées live, présents, absents',
    route: 'scanner-share',
    actionLabel: 'Commencer le scan',
  },
  {
    id: 'close',
    title: 'Clôture',
    subtitle: 'Statistiques, export, rapport final',
    route: 'statistiques',
    actionLabel: 'Voir le bilan',
  },
];

/** VENDRE — le public achète via le lien public */
export const VENDRE_OPERATING_STEPS: OperatingStepDef[] = [
  {
    id: 'ticket_types',
    title: 'Créer les billets',
    subtitle: 'Early Bird, Standard, VIP, VVIP…',
    route: 'billets',
    actionLabel: 'Créer les billets',
  },
  {
    id: 'prices',
    title: 'Définir les prix',
    subtitle: 'Ex. 5 000 · 10 000 · 25 000 · 50 000 FCFA',
    route: 'billets',
    actionLabel: 'Fixer les prix',
  },
  {
    id: 'stock',
    title: 'Définir les quantités',
    subtitle: 'Ex. 100 VIP · 500 Standard',
    route: 'billets',
    actionLabel: 'Définir le stock',
  },
  {
    id: 'publish',
    title: 'Publication',
    subtitle: 'Page publique invora.app/e/votre-evenement',
    route: 'parametres',
    actionLabel: 'Publier la billetterie',
  },
  {
    id: 'share',
    title: 'Partage',
    subtitle: 'WhatsApp, réseaux, email, QR public',
    route: 'pass-digitaux',
    actionLabel: 'Partager le lien',
  },
  {
    id: 'purchase',
    title: 'Achat',
    subtitle: 'L\'acheteur paie et reçoit son QR — sans installer INVORA',
    route: 'statistiques',
    actionLabel: 'Suivre les achats',
  },
  {
    id: 'event_day',
    title: 'Jour J',
    subtitle: 'Scanner, entrées live, capacité restante',
    route: 'scanner-share',
    actionLabel: 'Commencer le scan',
  },
  {
    id: 'close',
    title: 'Clôture',
    subtitle: 'Rapport financier, export, statistiques',
    route: 'statistiques',
    actionLabel: 'Voir le bilan',
  },
];

const INVITER_HIDDEN_SECTIONS: HubSectionId[] = ['tickets', 'revenue', 'badges', 'partners', 'participants'];
const VENDRE_HIDDEN_SECTIONS: HubSectionId[] = ['invitations', 'badges', 'participants'];

const INVITER_SECTION_ORDER: HubSectionId[] = [
  'overview',
  'invitations',
  'invites',
  'pass',
  'scanner',
  'stats',
  'team',
  'supports',
  'settings',
];

const VENDRE_SECTION_ORDER: HubSectionId[] = [
  'overview',
  'tickets',
  'pass',
  'team',
  'scanner',
  'revenue',
  'stats',
  'supports',
  'partners',
  'settings',
];

export function operatingStepsForUniverse(universe: MotherCardUniverse): OperatingStepDef[] {
  return universe === 'vendre' ? VENDRE_OPERATING_STEPS : INVITER_OPERATING_STEPS;
}

export function categoriesForUniverse(universe: MotherCardUniverse) {
  return subcategoriesForUniverse(universe);
}

export function isCategoryAllowedForUniverse(
  slug: CreativeCategorySlug,
  universe: MotherCardUniverse,
): boolean {
  return isSubcategoryInUniverse(slug, universe);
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
    vendre: 'Infos & publication',
  },
  invitations: {
    inviter: 'Invitations',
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
  revenue: {
    vendre: 'Revenus',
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
  scanner: {
    inviter: 'Scanner',
    vendre: 'Scanner',
  },
  supports: {
    inviter: 'Supports',
    vendre: 'Supports',
  },
  partners: {
    inviter: 'Partenaires',
    vendre: 'Partenaires',
  },
};

const EVENT_DAY_GRID_PRIORITY: HubSectionId[] = ['scanner', 'invites'];

const GESTION_SECTION_IDS: Record<MotherCardUniverse, HubSectionId[]> = {
  inviter: ['invitations', 'invites', 'pass', 'scanner', 'stats'],
  vendre: ['tickets', 'pass', 'team', 'scanner', 'revenue', 'stats'],
};

const OUTILS_SECTION_IDS: Record<MotherCardUniverse, HubSectionId[]> = {
  inviter: ['team', 'supports', 'settings'],
  vendre: ['supports', 'partners', 'settings'],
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
    { title: universe === 'inviter' ? 'Gestion' : 'Gestion événement', items: gestion },
    { title: 'Outils', items: outils },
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
  if (universe === 'inviter' && (route === 'billets' || route === 'wallet' || route === 'partenaires')) return null;
  if (universe === 'vendre' && route === 'invitations') return null;
  return route;
}

export function canonicalHubRedirect(
  route: string,
  universe: MotherCardUniverse,
): string | null {
  if (universe === 'inviter' && route === 'billets') return 'invitations';
  if (universe === 'vendre' && route === 'invitations') return 'billets';
  if (universe === 'inviter' && route === 'wallet') return 'invites';
  if (universe === 'inviter' && route === 'partenaires') return null;
  if (universe === 'inviter' && route === 'participants') return 'statistiques';
  if (universe === 'vendre' && route === 'participants') return 'statistiques';
  return null;
}

export function isHubRouteAllowedForUniverse(
  route: string,
  universe: MotherCardUniverse,
): boolean {
  return hubModuleRouteForUniverse(route, universe) !== null;
}
