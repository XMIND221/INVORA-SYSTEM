import { supabase } from '@/supabase/client';
import { withFetchTimeout } from '@/lib/fetch-timeout';
import { rpcCall } from '@/lib/supabase-call';
import { mapEventToOrganizerView } from '@/lib/organizer-event-mapper';
import type { Event } from '@/types/database';
import type { OrganizerEventRecord } from '@/types/organizer-event';
import type { EventStatus, EventUniverse, EventVisibility, ExperienceDraft } from '@/types/event';

/** Signature canonique Phase 34 — alignée migration 034 et mobile */
export interface CreateExperienceInput {
  title: string;
  universe: EventUniverse;
  visibility: EventVisibility;
  organizerId: string;
  description?: string;
  startsAt?: string;
  endsAt?: string;
  location?: string;
  coverUrl?: string;
  capacity?: number;
  creativeCategory?: string;
  locationLat?: number | null;
  locationLng?: number | null;
  locationPlaceId?: string;
  locationAddress?: string;
  selectedVariant?: string;
  accessTypes?: Record<string, unknown>;
}

export interface UpdateExperienceInput {
  eventId: string;
  title?: string;
  description?: string;
  universe?: EventUniverse;
  visibility?: EventVisibility;
  location?: string;
  startsAt?: string;
  endsAt?: string;
  coverUrl?: string;
  capacity?: number;
}

type RpcRow = Record<string, unknown>;

const RPC_TIMEOUT_MS = 15_000;
const GET_EVENT_TIMEOUT_MS = 8_000;

function parseEventRow(row: Event): Event {
  return row;
}

function parseRpcUuid(data: unknown): string {
  if (typeof data === 'string' && data.length > 0) return data;
  if (data && typeof data === 'object' && 'id' in data) {
    return String((data as { id: string }).id);
  }
  if (data != null && String(data) !== '[object Object]') {
    return String(data);
  }
  throw new Error('rpc_empty_id');
}

function buildEventStub(
  id: string,
  partial: {
    title: string;
    universe: EventUniverse;
    visibility: EventVisibility;
    organizerId: string;
    description?: string | null;
    location?: string | null;
    coverUrl?: string | null;
    status?: EventStatus;
  },
): Event {
  const now = new Date().toISOString();
  return {
    id,
    slug: `exp-${id.slice(0, 8)}`,
    title: partial.title,
    description: partial.description ?? null,
    universe: partial.universe,
    visibility: partial.visibility,
    status: partial.status ?? 'published',
    organizer_id: partial.organizerId,
    starts_at: null,
    ends_at: null,
    location: partial.location ?? null,
    cover_url: partial.coverUrl ?? null,
    capacity: null,
    published_at: now,
    created_at: now,
    updated_at: now,
  };
}

/** Lecture post-RPC avec timeout — ne bloque jamais indéfiniment. */
async function loadEventAfterMutation(id: string, fallback: Event): Promise<Event> {
  try {
    const row = await withFetchTimeout(getEvent(id), GET_EVENT_TIMEOUT_MS);
    if (row) return row;
    console.warn('[events] getEvent returned null, using stub', id);
  } catch (err) {
    console.warn('[events] getEvent failed, using stub', id, err);
  }
  return fallback;
}

export async function createExperience(input: CreateExperienceInput): Promise<Event> {
  console.log('[PUBLISH] BEFORE CREATE rpc create_experience', {
    title: input.title,
    universe: input.universe,
    visibility: input.visibility,
    capacity: input.capacity,
  });
  const data = await rpcCall<unknown>(
    'create_experience',
    {
      p_title: input.title,
      p_universe: input.universe,
      p_visibility: input.visibility,
      p_description: input.description ?? null,
      p_location: input.location ?? null,
      p_starts_at: input.startsAt ?? null,
      p_ends_at: input.endsAt ?? null,
      p_cover_url: input.coverUrl ?? null,
      p_capacity: input.capacity ?? null,
      p_creative_category: input.creativeCategory ?? null,
      p_location_lat: input.locationLat ?? null,
      p_location_lng: input.locationLng ?? null,
      p_location_place_id: input.locationPlaceId ?? null,
      p_location_address: input.locationAddress ?? null,
      p_selected_variant: input.selectedVariant ?? null,
      p_access_types: input.accessTypes ?? null,
    },
    RPC_TIMEOUT_MS,
  );

  const id = parseRpcUuid(data);
  const event = buildEventStub(id, {
    title: input.title,
    universe: input.universe,
    visibility: input.visibility,
    organizerId: input.organizerId,
    description: input.description ?? null,
    location: input.location ?? null,
    coverUrl: input.coverUrl ?? null,
    status: 'draft',
  });
  console.log('[PUBLISH] AFTER CREATE rpc', event.id);
  return event;
}

export async function updateExperience(input: UpdateExperienceInput): Promise<Event> {
  const stub = buildEventStub(input.eventId, {
    title: input.title ?? 'Expérience',
    universe: input.universe ?? 'inviter',
    visibility: input.visibility ?? 'private',
    organizerId: '',
    description: input.description ?? null,
    location: input.location ?? null,
    coverUrl: input.coverUrl ?? null,
    status: 'draft',
  });

  await rpcCall(
    'update_experience',
    {
      p_event_id: input.eventId,
      p_title: input.title ?? null,
      p_description: input.description ?? null,
      p_universe: input.universe ?? null,
      p_visibility: input.visibility ?? null,
      p_location: input.location ?? null,
      p_starts_at: input.startsAt ?? null,
      p_ends_at: input.endsAt ?? null,
      p_cover_url: input.coverUrl ?? null,
      p_capacity: input.capacity ?? null,
    },
    RPC_TIMEOUT_MS,
  );

  return stub;
}

export async function publishExperience(eventId: string): Promise<Event> {
  console.log('[PUBLISH] BEFORE CREATE rpc publish_experience', eventId);
  await rpcCall('publish_experience', { p_event_id: eventId }, RPC_TIMEOUT_MS);
  return buildEventStub(eventId, {
    title: 'Expérience',
    universe: 'inviter',
    visibility: 'private',
    organizerId: '',
    status: 'published',
  });
}

export async function archiveExperience(eventId: string): Promise<Event> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('archive_experience', { p_event_id: eventId });

  if (error) throw error;
  const event = await getEvent(eventId);
  if (!event) throw new Error('event_archive_failed');
  return event;
}

export async function reactivateExperience(eventId: string): Promise<Event> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reactivate_experience', { p_event_id: eventId });

  if (error) throw error;
  const event = await getEvent(eventId);
  if (!event) throw new Error('event_reactivate_failed');
  return event;
}

export async function deleteDraft(eventId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('delete_draft_experience', { p_event_id: eventId });

  if (error) throw error;
}

export async function duplicateExperience(eventId: string): Promise<Event> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('duplicate_experience', { p_event_id: eventId });

  if (error) throw error;
  const id = parseRpcUuid(data);
  const event = await getEvent(id);
  if (!event) throw new Error('event_duplicate_failed');
  return event;
}

export async function getEvent(eventId: string): Promise<Event | null> {
  const { data, error } = await supabase.from('events').select('*').eq('id', eventId).maybeSingle();

  if (error) throw error;
  return data ? parseEventRow(data as unknown as Event) : null;
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const { data, error } = await supabase.from('events').select('*').eq('slug', slug).maybeSingle();

  if (error) throw error;
  return data ? parseEventRow(data as unknown as Event) : null;
}

/** @deprecated use getEvent */
export const getEventById = getEvent;

export async function getOrganizerEventView(key: string): Promise<OrganizerEventRecord | null> {
  const { data, error } = await withFetchTimeout(
    (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_event_by_slug_or_id', { p_key: key }),
    RPC_TIMEOUT_MS,
  );

  if (error) {
    if (error.message.includes('forbidden')) throw new Error('forbidden');
    throw error;
  }
  if (!data || typeof data !== 'object') return null;

  const payload = data as unknown as { event: Event; metrics: RpcRow | null };
  return mapEventToOrganizerView(payload.event, payload.metrics);
}

export async function getOrganizerEvents(organizerId: string): Promise<OrganizerEventRecord[]> {
  const { data, error } = await withFetchTimeout(
    supabase
      .from('events')
      .select('*, event_metrics(*)')
      .eq('organizer_id', organizerId)
      .order('created_at', { ascending: false }),
    RPC_TIMEOUT_MS,
  );

  if (error) throw error;

  return (data ?? []).map((row) => {
    const r = row as unknown as Event & { event_metrics: RpcRow | RpcRow[] | null };
    const metrics = Array.isArray(r.event_metrics) ? r.event_metrics[0] : r.event_metrics;
    return mapEventToOrganizerView(r, metrics);
  });
}

/** @deprecated use getOrganizerEvents */
export async function listOrganizerEvents(organizerId: string): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('organizer_id', organizerId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as Event[];
}

export function draftToCreateInput(organizerId: string, draft: ExperienceDraft): CreateExperienceInput {
  if (!draft.title || !draft.universe || !draft.visibility) {
    throw new Error('Draft incomplet');
  }
  const capacity =
    typeof draft.capacity === 'number' && draft.capacity > 0 ? draft.capacity : undefined;
  const locationLine = draft.locationAddress?.trim() || draft.location;
  return {
    title: draft.title,
    universe: draft.universe,
    visibility: draft.visibility,
    organizerId,
    description: draft.description,
    location: locationLine,
    startsAt: draft.startsAt,
    endsAt: draft.endsAt,
    coverUrl: draft.coverUrl?.startsWith('blob:') ? undefined : draft.coverUrl,
    capacity,
    creativeCategory: draft.creativeCategory,
    locationLat: draft.locationLat,
    locationLng: draft.locationLng,
    locationPlaceId: draft.locationPlaceId,
    locationAddress: draft.locationAddress ?? locationLine,
    selectedVariant: draft.selectedVariant,
    accessTypes: draft.accessTypes,
  };
}

export function draftToUpdateInput(draft: ExperienceDraft, eventId: string): UpdateExperienceInput {
  return {
    eventId,
    title: draft.title,
    description: draft.description,
    universe: draft.universe,
    visibility: draft.visibility,
    location: draft.location,
    startsAt: draft.startsAt,
    endsAt: draft.endsAt,
    coverUrl: draft.coverUrl,
    capacity: draft.capacity,
  };
}
