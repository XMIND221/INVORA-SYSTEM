/** Nomenclature centralisée — types de notifications Phase 3. */
export const NOTIFICATION_TYPES = {
  TICKET_PURCHASED: 'ticket_purchased',
  PAYMENT_CONFIRMED: 'payment_confirmed',
  TICKET_AVAILABLE: 'ticket_available',
  EVENT_REMINDER: 'event_reminder',
  EVENT_UPDATED: 'event_updated',
  EVENT_CANCELLED: 'event_cancelled',
  FAVORITE_EVENT: 'favorite_event',
  FAVORITE_VENUE: 'favorite_venue',
} as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES] | string;

export type InboxNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  payload: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
};

export function isUnread(n: Pick<InboxNotification, 'readAt'>): boolean {
  return !n.readAt;
}

/** Route deep-link sûre (payload minimal). Fallback centre notifications. */
export function resolveNotificationRoute(n: InboxNotification): string {
  const payload = n.payload ?? {};
  const route = typeof payload.route === 'string' ? payload.route.trim() : '';
  if (route.startsWith('/')) return route;

  switch (n.type) {
    case NOTIFICATION_TYPES.PAYMENT_CONFIRMED:
    case NOTIFICATION_TYPES.TICKET_PURCHASED:
    case NOTIFICATION_TYPES.TICKET_AVAILABLE:
    case NOTIFICATION_TYPES.EVENT_REMINDER:
    case NOTIFICATION_TYPES.EVENT_UPDATED:
    case NOTIFICATION_TYPES.EVENT_CANCELLED:
      return '/(tabs)/wallet';
    case NOTIFICATION_TYPES.FAVORITE_VENUE:
      return '/(tabs)/accueil';
    case NOTIFICATION_TYPES.FAVORITE_EVENT:
      return '/(tabs)/compte/favoris';
    default:
      return '/(tabs)/compte/notifications';
  }
}

export function formatNotificationAge(iso: string, now = new Date()): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const diffMs = Math.max(0, now.getTime() - t);
  const min = Math.floor(diffMs / 60_000);
  if (min < 1) return "À l'instant";
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Hier';
  if (d < 7) return `Il y a ${d} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}
