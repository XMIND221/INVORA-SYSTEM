import { mapEventToOrganizerView } from '@/lib/organizer-event-mapper';
import {
  readEventCategorySlug,
  readEventCoverUrl,
  readEventLocationAddress,
  readEventLocationLat,
  readEventLocationLng,
} from '@/lib/event-row-fields';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';
import type { Event } from '@invora-types/database';
import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import type { CreativeCategorySlug } from '@/lib/creative-categories';

type RpcRow = Record<string, unknown>;

export type OrganizerEventListItem = OrganizerEventRecord & {
  coverUrl: string | null;
  startsAt: string | null;
  locationAddress?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  categorySlug?: CreativeCategorySlug | null;
};

/** Taille de lot — première page instantanée, suite progressive. */
export const ORGANIZER_EVENTS_PAGE_SIZE = 12;

/**
 * Colonnes liste uniquement — évite `select('*')` (description lourde,
 * access_types_config, secrets, JSON hub non utilisés à l'accueil).
 */
const ORGANIZER_EVENTS_LIST_SELECT = `
  id,
  slug,
  title,
  status,
  universe,
  visibility,
  capacity,
  starts_at,
  location,
  location_address,
  cover_url,
  creative_category,
  created_at,
  event_metrics (
    views,
    invitations_sent,
    invitations_created,
    invitations_claimed,
    invitations_opened,
    invitations_used,
    tickets_sold,
    scans_total,
    revenue_cents,
    organizer_revenue_fcfa,
    invora_commission_fcfa
  )
`.replace(/\s+/g, ' ').trim();

function mapRow(
  row: Event & { event_metrics?: RpcRow | RpcRow[] | null },
): OrganizerEventListItem {
  const metrics = Array.isArray(row.event_metrics) ? row.event_metrics[0] : row.event_metrics;
  const raw = row as unknown as Record<string, unknown>;
  return {
    ...mapEventToOrganizerView(row, metrics ?? null),
    coverUrl: readEventCoverUrl(raw),
    startsAt: row.starts_at ?? null,
    locationAddress: readEventLocationAddress(raw),
    locationLat: readEventLocationLat(raw),
    locationLng: readEventLocationLng(raw),
    categorySlug: (readEventCategorySlug(raw) ?? null) as CreativeCategorySlug | null,
  };
}

export type OrganizerEventsPage = {
  items: OrganizerEventListItem[];
  hasMore: boolean;
  page: number;
};

/** Une page d'événements organisateur (RLS). */
export async function getOrganizerEventsPage(
  _userId: string,
  page: number,
  pageSize = ORGANIZER_EVENTS_PAGE_SIZE,
): Promise<OrganizerEventsPage> {
  const from = Math.max(0, page) * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await supabase
    .from('events')
    .select(ORGANIZER_EVENTS_LIST_SELECT)
    .eq('organizer_id', _userId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  const items = (data ?? []).map((row) =>
    mapRow(row as unknown as Event & { event_metrics: RpcRow | RpcRow[] | null }),
  );

  return {
    items,
    hasMore: items.length >= pageSize,
    page,
  };
}

/**
 * Tous les événements (compat) — charge page par page pour ne pas saturer
 * le JSON d'un seul aller-retour géant.
 */
export async function getOrganizerEvents(_userId: string): Promise<OrganizerEventListItem[]> {
  const all: OrganizerEventListItem[] = [];
  let page = 0;
  // Garde-fou mémoire / réseau
  const maxPages = 50;

  while (page < maxPages) {
    const batch = await getOrganizerEventsPage(_userId, page);
    all.push(...batch.items);
    if (!batch.hasMore) break;
    page += 1;
  }

  return all;
}

export async function getOrganizerEventById(
  _userId: string,
  eventId: string,
): Promise<OrganizerEventListItem | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_event_by_slug_or_id', { p_key: eventId });

  if (error) {
    if (getSupabaseMessage(error).toLowerCase().includes('forbidden')) return null;
    throw error;
  }

  if (!data || typeof data !== 'object') return null;

  const payload = data as { event?: Event; metrics?: RpcRow | null };
  if (!payload.event) return null;

  const event = payload.event as unknown as Record<string, unknown>;
  // Payload public (vitrine) : pas d'organizer_id — ne jamais l'afficher comme « mon » hub.
  if (event.organizer_id == null || String(event.organizer_id).length === 0) {
    return null;
  }
  return {
    ...mapEventToOrganizerView(payload.event as Event, payload.metrics ?? null),
    coverUrl: readEventCoverUrl(event),
    startsAt: event.starts_at != null ? String(event.starts_at) : null,
    locationAddress: readEventLocationAddress(event),
    locationLat: readEventLocationLat(event),
    locationLng: readEventLocationLng(event),
    categorySlug: (readEventCategorySlug(event) ?? null) as CreativeCategorySlug | null,
  };
}
