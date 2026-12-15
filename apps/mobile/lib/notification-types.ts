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
  INVITATION_CLAIMED: 'invitation_claimed',
  INVITATION_CLAIMED_ORG: 'invitation_claimed_org',
  INVITATION_OPENED: 'invitation_opened',
  INVITATION_SENT: 'invitation_sent',
  INVITATION_RECEIVED: 'invitation_received',
  PAYMENT_RECEIVED: 'payment_received',
  ACCESS_USED: 'access_used',
  TICKET_USED: 'ticket_used',
  SECURITY_INCIDENT: 'security_incident',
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

export type NotificationInboxTab = 'all' | 'tickets' | 'invitations' | 'events' | 'alerts';

export const NOTIFICATION_INBOX_TABS: { id: NotificationInboxTab; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'tickets', label: 'Billets' },
  { id: 'invitations', label: 'Invitations' },
  { id: 'events', label: 'Événements' },
  { id: 'alerts', label: 'Alertes' },
];

/** Classe une notif pour les onglets du centre — jamais tout mélanger. */
export function notificationInboxTab(type: NotificationType): Exclude<NotificationInboxTab, 'all'> {
  switch (type) {
    case NOTIFICATION_TYPES.TICKET_PURCHASED:
    case NOTIFICATION_TYPES.PAYMENT_CONFIRMED:
    case NOTIFICATION_TYPES.TICKET_AVAILABLE:
    case NOTIFICATION_TYPES.TICKET_USED:
      return 'tickets';
    case NOTIFICATION_TYPES.INVITATION_RECEIVED:
    case NOTIFICATION_TYPES.INVITATION_CLAIMED:
    case NOTIFICATION_TYPES.INVITATION_CLAIMED_ORG:
    case NOTIFICATION_TYPES.ACCESS_USED:
      return 'invitations';
    case NOTIFICATION_TYPES.EVENT_REMINDER:
    case NOTIFICATION_TYPES.EVENT_UPDATED:
    case NOTIFICATION_TYPES.EVENT_CANCELLED:
    case NOTIFICATION_TYPES.FAVORITE_EVENT:
    case NOTIFICATION_TYPES.FAVORITE_VENUE:
      return 'events';
    default:
      return 'alerts';
  }
}

/** Route deep-link sûre (payload minimal). Fallback centre notifications. */
export function resolveNotificationRoute(n: InboxNotification): string {
  const payload = n.payload ?? {};
  const route = typeof payload.route === 'string' ? payload.route.trim() : '';
  // Une route qui pointe vers la liste des notifications elle-même ne mène nulle part :
  // on retombe sur l'événement concerné (cas des « invitation ouverte / envoyée »).
  const isInboxRoute = /^\/(\(tabs\)\/)?compte\/notifications\/?$/.test(route);
  if (route.startsWith('/') && !isInboxRoute) return route;

  const eventId =
    typeof payload.eventId === 'string'
      ? payload.eventId
      : typeof payload.event_id === 'string'
        ? payload.event_id
        : '';

  switch (n.type) {
    case NOTIFICATION_TYPES.INVITATION_RECEIVED:
      return '/(tabs)/invitations';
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
    case NOTIFICATION_TYPES.INVITATION_CLAIMED:
    case NOTIFICATION_TYPES.INVITATION_CLAIMED_ORG:
    case NOTIFICATION_TYPES.INVITATION_OPENED:
    case NOTIFICATION_TYPES.INVITATION_SENT:
      return eventId ? `/(tabs)/evenements/${eventId}` : '/(tabs)/compte/notifications';
    case NOTIFICATION_TYPES.PAYMENT_RECEIVED:
      return eventId ? `/(tabs)/evenements/${eventId}` : '/(tabs)/compte/credits';
    case NOTIFICATION_TYPES.ACCESS_USED:
    case NOTIFICATION_TYPES.TICKET_USED:
    case NOTIFICATION_TYPES.SECURITY_INCIDENT:
      return eventId ? `/(tabs)/evenements/${eventId}/jour-j` : '/(tabs)/compte/notifications';
    default:
      return eventId ? `/(tabs)/evenements/${eventId}` : '/(tabs)/compte/notifications';
  }
}

export function resolvePushTapRoute(data: Record<string, unknown> | undefined | null): string {
  if (!data) return '/(tabs)/compte/notifications';
  return resolveNotificationRoute({
    id: '',
    type: typeof data.kind === 'string' ? data.kind : typeof data.type === 'string' ? data.type : '',
    title: '',
    body: null,
    payload: data,
    readAt: null,
    createdAt: '',
  });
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
