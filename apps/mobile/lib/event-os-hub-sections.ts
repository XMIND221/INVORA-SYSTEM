import type { Ionicons } from '@expo/vector-icons';

type IonIcon = keyof typeof Ionicons.glyphMap;

export type HubSectionId =
  | 'overview'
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
  | 'supports'
  | 'settings';

export type HubSectionDef = {
  id: HubSectionId;
  label: string;
  route: string | null;
  icon: IonIcon;
};

/** Sections Hub Event OS — routes Expo existantes */
export const EVENT_OS_HUB_SECTIONS: HubSectionDef[] = [
  { id: 'overview', label: 'Aperçu', route: null, icon: 'sparkles-outline' },
  { id: 'invitations', label: 'Invitations', route: 'invitations', icon: 'mail-outline' },
  { id: 'invites', label: 'Invités', route: 'invites', icon: 'person-add-outline' },
  { id: 'tickets', label: 'Billets', route: 'billets', icon: 'ticket-outline' },
  { id: 'badges', label: 'Badges', route: 'badges', icon: 'ribbon-outline' },
  { id: 'pass', label: 'Distribution', route: 'pass-digitaux', icon: 'paper-plane-outline' },
  { id: 'participants', label: 'Participants', route: 'participants', icon: 'people-outline' },
  { id: 'team', label: 'Équipe', route: 'equipe', icon: 'people-circle-outline' },
  { id: 'scanner', label: 'Scanner', route: 'scanner-share', icon: 'qr-code-outline' },
  { id: 'partners', label: 'Partenaires', route: 'partenaires', icon: 'megaphone-outline' },
  { id: 'revenue', label: 'Revenus', route: 'wallet', icon: 'card-outline' },
  { id: 'stats', label: 'Statistiques', route: 'statistiques', icon: 'trending-up-outline' },
  { id: 'supports', label: 'Supports', route: 'studio', icon: 'image-outline' },
  { id: 'settings', label: 'Paramètres', route: 'parametres', icon: 'settings-outline' },
];

export function hubSectionHref(eventId: string, section: HubSectionDef): string {
  if (!section.route) return `/(tabs)/evenements/${eventId}`;
  return `/(tabs)/evenements/${eventId}/${section.route}`;
}
