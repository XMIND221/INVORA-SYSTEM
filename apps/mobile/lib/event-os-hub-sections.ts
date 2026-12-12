import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { HUB_SECTION_ICON } from '@/lib/invora-icon-registry';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type { MotherCardUniverse } from '@/lib/mother-card';

export type HubSectionId =
  | 'overview'
  | 'mes-acces'
  | 'sales'
  | 'invitations'
  | 'invites'
  | 'tickets'
  | 'badges'
  | 'pass'
  | 'participants'
  | 'team'
  | 'scanner'
  | 'partners'
  | 'revenue'
  | 'stats'
  | 'communication'
  | 'supports'
  | 'settings'
  | 'plan-de-salle'
  | 'broadcast';

export type HubSectionDef = {
  id: HubSectionId;
  label: string;
  route: string | null;
  icon: InvoraIconName;
};

/** Sections Hub Event OS — routes Expo existantes */
export const EVENT_OS_HUB_SECTIONS: HubSectionDef[] = [
  { id: 'overview', label: 'Aperçu', route: null, icon: 'sparkles' },
  { id: 'mes-acces', label: 'Invités', route: 'mes-acces', icon: 'mes-acces' },
  { id: 'sales', label: 'Ventes', route: 'wallet', icon: 'cash' },
  { id: 'invitations', label: 'Invités', route: 'invitations', icon: 'mail' },
  { id: 'invites', label: 'Invités', route: 'mes-acces', icon: 'invites' },
  { id: 'tickets', label: 'Billets', route: 'billets', icon: 'billets' },
  { id: 'badges', label: 'Badges', route: 'badges', icon: 'ribbon' },
  { id: 'pass', label: 'Distribution', route: 'pass-digitaux', icon: 'distribution' },
  { id: 'participants', label: 'Participants', route: 'participants', icon: 'people' },
  { id: 'team', label: 'Équipe', route: 'equipe', icon: 'equipe' },
  { id: 'scanner', label: 'Scanner', route: 'scanner-share', icon: 'scanner' },
  { id: 'partners', label: 'Partenaires', route: 'partenaires', icon: 'megaphone' },
  { id: 'revenue', label: 'Revenus', route: 'wallet', icon: 'card' },
  { id: 'stats', label: 'Suivi', route: 'statistiques', icon: 'stats' },
  { id: 'communication', label: 'Communication', route: 'studio', icon: 'studio' },
  { id: 'supports', label: 'Supports', route: 'supports', icon: 'supports' },
  { id: 'settings', label: 'Modifier l’événement', route: 'parametres', icon: 'pencil' },
  { id: 'plan-de-salle', label: 'Plan de salle', route: 'plan-de-salle', icon: 'grid' },
  { id: 'broadcast', label: 'Prévenir les invités', route: 'prevenir', icon: 'megaphone' },
];

export function hubSectionRoute(section: HubSectionDef, universe?: MotherCardUniverse): string | null {
  if (!section.route) return null;
  if (section.id === 'partners') return null;
  if (universe === 'inviter' && section.id === 'communication') {
    return INVITER_DISTRIBUTION_ROUTE;
  }
  return section.route;
}

export function hubSectionHref(
  eventId: string,
  section: HubSectionDef,
  universe?: MotherCardUniverse,
): string {
  const route = hubSectionRoute(section, universe);
  if (!route) return `/(tabs)/evenements/${eventId}`;
  return `/(tabs)/evenements/${eventId}/${route}`;
}

export function hubSectionIcon(id: HubSectionId): InvoraIconName {
  return HUB_SECTION_ICON[id] ?? 'sparkles';
}
