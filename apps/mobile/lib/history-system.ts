import type { OrganizerEventListItem } from '@/services/events.service';
import { formatFcfa } from '@/lib/format-fcfa';

export type HistoryCategory =
  | 'event_created'
  | 'invitation_sent'
  | 'ticket_sold'
  | 'scan'
  | 'revenue';

export type HistoryEntry = {
  id: string;
  category: HistoryCategory;
  title: string;
  detail: string;
  at: string;
  eventId: string;
  eventTitle: string;
  route?: string;
};

const CATEGORY_LABEL: Record<HistoryCategory, string> = {
  event_created: 'Événement créé',
  invitation_sent: 'Invitation distribuée',
  ticket_sold: 'Billet vendu',
  scan: 'Scan effectué',
  revenue: 'Revenu généré',
};

export function historyCategoryLabel(category: HistoryCategory): string {
  return CATEGORY_LABEL[category];
}

/** Historique centralisé — agrégé depuis analytics événements (client). */
export function buildCentralHistory(events: OrganizerEventListItem[]): HistoryEntry[] {
  const items: HistoryEntry[] = [];

  for (const event of events) {
    const at = event.startsAt ?? new Date().toISOString();
    const isInviter = event.universe === 'inviter';

    items.push({
      id: `${event.id}-created`,
      category: 'event_created',
      title: historyCategoryLabel('event_created'),
      detail: event.title,
      at,
      eventId: event.id,
      eventTitle: event.title,
      route: `/(tabs)/evenements/${event.id}`,
    });

    if (isInviter && event.analytics.invitationsSent > 0) {
      items.push({
        id: `${event.id}-invites`,
        category: 'invitation_sent',
        title: historyCategoryLabel('invitation_sent'),
        detail: `${event.analytics.invitationsSent} Mother Card${event.analytics.invitationsSent > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        eventTitle: event.title,
        route: `/(tabs)/evenements/${event.id}/mes-acces/distribute`,
      });
    }

    if (!isInviter && event.analytics.ticketsSold > 0) {
      items.push({
        id: `${event.id}-tickets`,
        category: 'ticket_sold',
        title: historyCategoryLabel('ticket_sold'),
        detail: `${event.analytics.ticketsSold} billet${event.analytics.ticketsSold > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        eventTitle: event.title,
        route: `/(tabs)/evenements/${event.id}/mes-acces`,
      });
    }

    if (event.analytics.scansDone > 0) {
      items.push({
        id: `${event.id}-scans`,
        category: 'scan',
        title: historyCategoryLabel('scan'),
        detail: `${event.analytics.scansDone} entrée${event.analytics.scansDone > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        eventTitle: event.title,
        route: `/(tabs)/evenements/${event.id}/statistiques`,
      });
    }

    const revenue = event.analytics.revenueFcfa ?? 0;
    if (revenue > 0) {
      items.push({
        id: `${event.id}-revenue`,
        category: 'revenue',
        title: historyCategoryLabel('revenue'),
        detail: `${formatFcfa(revenue)} · ${event.title}`,
        at,
        eventId: event.id,
        eventTitle: event.title,
        route: `/(tabs)/evenements/${event.id}/wallet`,
      });
    }
  }

  return items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}
