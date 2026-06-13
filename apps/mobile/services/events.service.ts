import { mapEventToOrganizerView } from '@/lib/organizer-event-mapper';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';
import type { Event } from '@invora-types/database';
import type { OrganizerEventRecord } from '@invora-types/organizer-event';

type RpcRow = Record<string, unknown>;

export type OrganizerEventListItem = OrganizerEventRecord & {
  coverUrl: string | null;
  startsAt: string | null;
};

function mapRow(
  row: Event & { event_metrics?: RpcRow | RpcRow[] | null },
): OrganizerEventListItem {
  const metrics = Array.isArray(row.event_metrics) ? row.event_metrics[0] : row.event_metrics;
  return {
    ...mapEventToOrganizerView(row, metrics ?? null),
    coverUrl: row.cover_url ?? null,
    startsAt: row.starts_at ?? null,
  };
}

/** Événements accessibles — filtrage via RLS (organisateur, scanner, staff, partenaire). */
export async function getOrganizerEvents(_userId: string): Promise<OrganizerEventListItem[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*, event_metrics(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => mapRow(row as unknown as Event & { event_metrics: RpcRow | RpcRow[] | null }));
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

  const event = payload.event;
  return {
    ...mapEventToOrganizerView(event, payload.metrics ?? null),
    coverUrl: event.cover_url ?? null,
    startsAt: event.starts_at ?? null,
  };
}
