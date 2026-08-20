/**
 * Helpers purs — dashboard organisateur (Phase 9).
 * Aucun calcul financier. Aucun secret.
 */

export const EVENT_STATUS_LABEL_FR: Record<string, string> = {
  draft: 'Brouillon',
  scheduled: 'Programmé',
  published: 'Publié',
  live: 'En ligne',
  ended: 'Terminé',
  archived: 'Archivé',
};

export type OrganizerStatusTone = 'neutral' | 'accent' | 'pro' | 'success' | 'warning' | 'error';

const PRIVATE_KEY_RE =
  /organizer_id|payout|resp_|access_token|accesstoken|qr|secure.?link|paytech|wallet|scanner|password|secret|iban|document|application_id/i;

export function formatOrganizerEventStatus(status: string | null | undefined): string {
  if (!status?.trim()) return 'Inconnu';
  return EVENT_STATUS_LABEL_FR[status] ?? status;
}

export function organizerStatusTone(status: string | null | undefined): OrganizerStatusTone {
  switch (status) {
    case 'published':
    case 'live':
      return 'pro';
    case 'scheduled':
      return 'accent';
    case 'draft':
      return 'warning';
    case 'ended':
    case 'archived':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export type EventBucketCounts = {
  total: number;
  draft: number;
  published: number;
  live: number;
  ended: number;
  upcoming: number;
  active: number;
};

export function countEventsByBucket(
  events: Array<{ status?: string | null; startsAt?: string | null }>,
  nowMs = Date.now(),
): EventBucketCounts {
  const counts: EventBucketCounts = {
    total: events.length,
    draft: 0,
    published: 0,
    live: 0,
    ended: 0,
    upcoming: 0,
    active: 0,
  };
  for (const ev of events) {
    if (ev.status === 'draft') counts.draft += 1;
    if (ev.status === 'published') counts.published += 1;
    if (ev.status === 'live') counts.live += 1;
    if (ev.status === 'ended' || ev.status === 'archived') counts.ended += 1;
    if (ev.status === 'published' || ev.status === 'live') counts.active += 1;
    const start = ev.startsAt ? new Date(ev.startsAt).getTime() : Number.NaN;
    if (
      Number.isFinite(start) &&
      start > nowMs &&
      (ev.status === 'scheduled' || ev.status === 'published' || ev.status === 'live')
    ) {
      counts.upcoming += 1;
    }
  }
  return counts;
}

export function findLeakedPrivateKeys(row: Record<string, unknown>): string[] {
  return Object.keys(row).filter((k) => PRIVATE_KEY_RE.test(k));
}

export function canOpenOrganizerDashboard(userId: string | null | undefined): boolean {
  return Boolean(userId?.trim());
}

export function organizerPublicProfileHref(eventId: string): string {
  return `/(tabs)/explorer/etablissement/${eventId}`;
}

export function organizerManageEventHref(input: {
  id: string;
  isProfessionalVenue?: boolean;
  venueEventId?: string | null;
}): string {
  if (input.isProfessionalVenue || input.venueEventId === input.id) {
    return '/(tabs)/compte/professionnel/etablissement';
  }
  return `/(tabs)/evenements/${input.id}`;
}

export function organizerEventAnalyticsHref(eventId: string): string {
  return `/(tabs)/compte/professionnel/etablissement/analytics/${eventId}`;
}

export const MAX_VENUE_GALLERY = 8;

export function mergeVenueGalleryUrls(
  existing: Array<string | null | undefined>,
  added: Array<string | null | undefined>,
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of [...existing, ...added]) {
    const v = raw?.trim();
    if (!v) continue;
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
    if (out.length >= MAX_VENUE_GALLERY) break;
  }
  return out;
}

export type OrganizerDashboardSnapshot = {
  eventsTotal: number;
  eventsDraft: number;
  eventsPublished: number;
  eventsLive: number;
  eventsEnded: number;
  eventsUpcoming: number;
  ticketsSold: number;
  ticketsRemaining: number;
  offersActive: number;
  venueEventId: string | null;
  venueTitle: string | null;
  venueStatus: string | null;
  venueVisibility: string | null;
  venueCoverUrl: string | null;
  venueCity: string | null;
  venueEstablishmentType: string | null;
  venueIsPublished: boolean;
};

function readInt(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Math.trunc(Number(value));
  }
  return 0;
}

function readText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t || null;
}

export function mapOrganizerDashboardSnapshot(
  row: Record<string, unknown> | null | undefined,
): OrganizerDashboardSnapshot {
  if (!row) {
    return {
      eventsTotal: 0,
      eventsDraft: 0,
      eventsPublished: 0,
      eventsLive: 0,
      eventsEnded: 0,
      eventsUpcoming: 0,
      ticketsSold: 0,
      ticketsRemaining: 0,
      offersActive: 0,
      venueEventId: null,
      venueTitle: null,
      venueStatus: null,
      venueVisibility: null,
      venueCoverUrl: null,
      venueCity: null,
      venueEstablishmentType: null,
      venueIsPublished: false,
    };
  }
  return {
    eventsTotal: readInt(row.events_total ?? row.eventsTotal),
    eventsDraft: readInt(row.events_draft ?? row.eventsDraft),
    eventsPublished: readInt(row.events_published ?? row.eventsPublished),
    eventsLive: readInt(row.events_live ?? row.eventsLive),
    eventsEnded: readInt(row.events_ended ?? row.eventsEnded),
    eventsUpcoming: readInt(row.events_upcoming ?? row.eventsUpcoming),
    ticketsSold: readInt(row.tickets_sold ?? row.ticketsSold),
    ticketsRemaining: readInt(row.tickets_remaining ?? row.ticketsRemaining),
    offersActive: readInt(row.offers_active ?? row.offersActive),
    venueEventId: readText(row.venue_event_id ?? row.venueEventId),
    venueTitle: readText(row.venue_title ?? row.venueTitle),
    venueStatus: readText(row.venue_status ?? row.venueStatus),
    venueVisibility: readText(row.venue_visibility ?? row.venueVisibility),
    venueCoverUrl: readText(row.venue_cover_url ?? row.venueCoverUrl),
    venueCity: readText(row.venue_city ?? row.venueCity),
    venueEstablishmentType: readText(row.venue_establishment_type ?? row.venueEstablishmentType),
    venueIsPublished: Boolean(row.venue_is_published ?? row.venueIsPublished ?? false),
  };
}

export function snapshotFromEventBuckets(
  buckets: EventBucketCounts,
  extras?: Partial<OrganizerDashboardSnapshot>,
): OrganizerDashboardSnapshot {
  return {
    eventsTotal: buckets.total,
    eventsDraft: buckets.draft,
    eventsPublished: buckets.published,
    eventsLive: buckets.live,
    eventsEnded: buckets.ended,
    eventsUpcoming: buckets.upcoming,
    ticketsSold: extras?.ticketsSold ?? 0,
    ticketsRemaining: extras?.ticketsRemaining ?? 0,
    offersActive: extras?.offersActive ?? 0,
    venueEventId: extras?.venueEventId ?? null,
    venueTitle: extras?.venueTitle ?? null,
    venueStatus: extras?.venueStatus ?? null,
    venueVisibility: extras?.venueVisibility ?? null,
    venueCoverUrl: extras?.venueCoverUrl ?? null,
    venueCity: extras?.venueCity ?? null,
    venueEstablishmentType: extras?.venueEstablishmentType ?? null,
    venueIsPublished: extras?.venueIsPublished ?? false,
  };
}
