import type { OrganizerEventListItem } from '@/services/events.service';
import { distributionHref } from '@/lib/mes-acces-routes';

export type NotificationTone = 'success' | 'info' | 'warning' | 'error';

export type NotificationItem = {
  id: string;
  tone: NotificationTone;
  title: string;
  detail: string;
  at: string;
  eventId?: string;
  route?: string;
  read?: boolean;
};

function sameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function eventDayLabel(startsAt: string | null | undefined, now = new Date()): 'today' | 'tomorrow' | null {
  if (!startsAt) return null;
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return null;
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (sameCalendarDay(start, now)) return 'today';
  if (sameCalendarDay(start, tomorrow)) return 'tomorrow';
  return null;
}

/** Centre notifications — feed dérivé des analytics événements (client). */
export function buildNotificationFeed(events: OrganizerEventListItem[]): NotificationItem[] {
  const items: NotificationItem[] = [];
  const now = new Date();

  for (const event of events) {
    if (event.status === 'archived') continue;

    const isInviter = event.universe === 'inviter';
    const at = event.startsAt ?? now.toISOString();
    const day = eventDayLabel(event.startsAt, now);

    if (day === 'today') {
      items.push({
        id: `${event.id}-today`,
        tone: 'warning',
        title: 'Événement aujourd\'hui',
        detail: event.title,
        at,
        eventId: event.id,
        route: `/(tabs)/evenements/${event.id}/scanner-share`,
      });
    } else if (day === 'tomorrow') {
      items.push({
        id: `${event.id}-tomorrow`,
        tone: 'info',
        title: 'Événement demain',
        detail: event.title,
        at,
        eventId: event.id,
        route: `/(tabs)/evenements/${event.id}`,
      });
    }

    if (event.status === 'draft') {
      items.push({
        id: `${event.id}-draft`,
        tone: 'warning',
        title: isInviter ? 'Distribution en brouillon' : 'Mother Card en brouillon',
        detail: event.title,
        at,
        eventId: event.id,
        route: isInviter ? distributionHref(event.id, 'inviter') : `/(tabs)/evenements/${event.id}/studio`,
      });
    }

    if (event.status === 'published' || event.status === 'live') {
      items.push({
        id: `${event.id}-published`,
        tone: 'success',
        title: 'Événement publié',
        detail: event.title,
        at,
        eventId: event.id,
      });
    }

    if (isInviter && event.analytics.invitationsSent > 0) {
      items.push({
        id: `${event.id}-invites`,
        tone: 'info',
        title: 'Invitations distribuées',
        detail: `${event.analytics.invitationsSent} Mother Card${event.analytics.invitationsSent > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        route: `/(tabs)/evenements/${event.id}/mes-acces/distribute`,
      });
    }

    const claimed = event.analytics.invitationsAccepted ?? 0;
    if (isInviter && claimed > 0) {
      items.push({
        id: `${event.id}-claimed`,
        tone: 'success',
        title: 'Invitations récupérées',
        detail: `${claimed} accès récupéré${claimed > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        route: `/(tabs)/evenements/${event.id}/mes-acces`,
      });
    }

    if (!isInviter && event.analytics.ticketsSold > 0) {
      items.push({
        id: `${event.id}-sales`,
        tone: 'success',
        title: 'Billet acheté',
        detail: `${event.analytics.ticketsSold} vente${event.analytics.ticketsSold > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        route: `/(tabs)/evenements/${event.id}/mes-acces`,
      });

      const revenue = event.analytics.revenueFcfa ?? 0;
      if (revenue > 0) {
        items.push({
          id: `${event.id}-payment`,
          tone: 'success',
          title: 'Paiement reçu',
          detail: `${event.title}`,
          at,
          eventId: event.id,
          route: `/(tabs)/evenements/${event.id}/wallet`,
        });
      }
    }

    if (event.analytics.scansDone > 0) {
      items.push({
        id: `${event.id}-scan-ok`,
        tone: 'success',
        title: 'Scan validé',
        detail: `${event.analytics.scansDone} entrée${event.analytics.scansDone > 1 ? 's' : ''} · ${event.title}`,
        at,
        eventId: event.id,
        route: `/(tabs)/evenements/${event.id}/statistiques`,
      });
    }
  }

  return items
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 50);
}
