import type { EventStatus } from '@invora-types/event';
import type { OrganizerEventListItem } from '@/services/events.service';

export type AccueilActivityItem = {
  id: string;
  /** Événement concerné — affiché à la place d'une heure (les métriques n'ont pas d'horodatage réel). */
  eventTitle: string;
  label: string;
};

const DYNAMIC_MESSAGES = [
  'Prêt à gérer vos invitations ?',
  'Votre événement vous attend.',
] as const;

/** Statuts affichés sur l'accueil — vocabulaire organisateur INVITER. */
export function accueilStatusLabel(status: EventStatus): string {
  if (status === 'draft') return 'Brouillon';
  if (status === 'ended' || status === 'cancelled') return 'Terminé';
  if (status === 'archived') return 'Archivé';
  return 'Publié';
}

export function accueilStatusColor(status: EventStatus): string {
  if (status === 'draft') return '#9CA3AF';
  if (status === 'ended' || status === 'cancelled' || status === 'archived') return '#6B7280';
  return '#CFC3FA';
}

/** Événement de l’espace organisateur — jamais un établissement visiteur. */
export function isOrganizerSpaceEvent(event: {
  universe?: string | null;
  isProfessionalVenue?: boolean;
}): boolean {
  if (event.isProfessionalVenue) return false;
  return event.universe === 'inviter';
}

export function filterInviterEvents(events: OrganizerEventListItem[]): OrganizerEventListItem[] {
  return events.filter(isOrganizerSpaceEvent);
}

export function recentInviterEvents(
  events: OrganizerEventListItem[],
  limit = 5,
): OrganizerEventListItem[] {
  const rank = (status: EventStatus) => {
    if (status === 'live') return 0;
    if (status === 'published') return 1;
    if (status === 'draft') return 2;
    if (status === 'ended') return 3;
    return 4;
  };
  return [...filterInviterEvents(events)]
    .sort((a, b) => rank(a.status) - rank(b.status))
    .slice(0, limit);
}

export function pickDynamicMessage(events: OrganizerEventListItem[]): string {
  const inviter = filterInviterEvents(events);
  if (inviter.length === 0) return DYNAMIC_MESSAGES[0];
  if (inviter.some((e) => e.status === 'draft')) return DYNAMIC_MESSAGES[1];
  const hour = new Date().getHours();
  const idx = hour % DYNAMIC_MESSAGES.length;
  return DYNAMIC_MESSAGES[idx]!;
}

export function primaryEventForShortcuts(events: OrganizerEventListItem[]): OrganizerEventListItem | null {
  return recentInviterEvents(events, 1)[0] ?? null;
}

/**
 * Activité récente dérivée des vraies métriques des événements (sans appel réseau supplémentaire).
 * Aucune heure n'est inventée : chaque ligne indique l'événement concerné.
 */
export function buildAccueilActivity(events: OrganizerEventListItem[], limit = 6): AccueilActivityItem[] {
  const items: AccueilActivityItem[] = [];

  for (const event of filterInviterEvents(events)) {
    const sent = event.analytics.invitationsSent ?? 0;
    const claimed = event.analytics.invitationsAccepted ?? 0;
    const scans = event.analytics.scansDone ?? 0;

    if (sent > 0) {
      items.push({
        id: `${event.id}-sent`,
        eventTitle: event.title,
        label: `${sent} invitation${sent > 1 ? 's' : ''} distribuée${sent > 1 ? 's' : ''}`,
      });
    }
    if (claimed > 0) {
      items.push({
        id: `${event.id}-claimed`,
        eventTitle: event.title,
        label: `${claimed} invité${claimed > 1 ? 's' : ''} ont récupéré leur accès`,
      });
    }
    if (scans > 0) {
      items.push({
        id: `${event.id}-scans`,
        eventTitle: event.title,
        label: `${scans} accès scanné${scans > 1 ? 's' : ''}`,
      });
    }
    if (event.status === 'published' || event.status === 'live') {
      items.push({
        id: `${event.id}-published`,
        eventTitle: event.title,
        label: 'Événement publié',
      });
    }
  }

  return items.slice(0, limit);
}

export function guestCountLabel(event: OrganizerEventListItem): string {
  const count = event.metrics.accesses ?? 0;
  if (count === 0) return '0 invité';
  return `${count} invité${count > 1 ? 's' : ''}`;
}
