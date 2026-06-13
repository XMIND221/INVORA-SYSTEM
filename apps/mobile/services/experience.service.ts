import {
  buildAccessTypesPayload,
  loadParticipantRolesFromEvent,
  mergeAccessRolesForSave,
  participantTotals,
  type AccessTypeItem,
} from '@/lib/access-types';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';
import type { ExperienceUniverse } from '@/types/experience-create';

/** Signature canonique Phase 34 — alignée migration 034 */
export type CreateExperienceInput = {
  title: string;
  universe: ExperienceUniverse;
  visibility: 'private' | 'public' | 'unlisted';
  description?: string;
  location?: string;
  startsAt?: string;
  coverUrl?: string;
  capacity?: number;
  creativeCategory?: string;
  locationLat?: number | null;
  locationLng?: number | null;
  locationPlaceId?: string;
  locationAddress?: string;
  selectedVariant?: string;
  accessTypes?: Record<string, unknown>;
};

export async function rpcCreateExperience(input: CreateExperienceInput): Promise<string> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_experience', {
    p_title: input.title,
    p_universe: input.universe,
    p_visibility: input.visibility,
    p_description: input.description ?? null,
    p_location: input.location ?? null,
    p_starts_at: input.startsAt ?? null,
    p_ends_at: null,
    p_cover_url: input.coverUrl ?? null,
    p_capacity: input.capacity ?? null,
    p_creative_category: input.creativeCategory ?? null,
    p_location_lat: input.locationLat ?? null,
    p_location_lng: input.locationLng ?? null,
    p_location_place_id: input.locationPlaceId ?? null,
    p_location_address: input.locationAddress ?? null,
    p_selected_variant: input.selectedVariant ?? null,
    p_access_types: input.accessTypes ?? null,
  });

  if (error) throw error;
  return String(data);
}

export async function rpcUpdateExperience(
  eventId: string,
  input: Partial<CreateExperienceInput>,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('update_experience', {
    p_event_id: eventId,
    p_title: input.title ?? null,
    p_description: input.description ?? null,
    p_universe: input.universe ?? null,
    p_visibility: input.visibility ?? null,
    p_location: input.location ?? null,
    p_starts_at: input.startsAt ?? null,
    p_ends_at: null,
    p_cover_url: input.coverUrl ?? null,
    p_capacity: input.capacity ?? null,
  });

  if (error) throw error;
}

export async function rpcUpdateEventAccessConfig(
  eventId: string,
  accessTypes: Record<string, unknown>,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('update_event_access_config', {
    p_event_id: eventId,
    p_access_types: accessTypes,
  });

  if (error) throw error;
}

type AccessPayload = ReturnType<typeof buildAccessTypesPayload>;

async function syncAccessTypesTable(eventId: string, payload: AccessPayload): Promise<void> {
  const { error: deleteError } = await supabase.from('access_types').delete().eq('event_id', eventId);
  if (deleteError) throw deleteError;

  const rows = [...payload.guest, ...payload.team].map((item) => ({
    event_id: eventId,
    code: item.code,
    label: item.label,
    description: item.group,
    max_guests: item.quantity > 0 ? item.quantity : null,
  }));

  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from('access_types').insert(rows);
  if (insertError) throw insertError;
}

/** Sauvegarde directe — events.access_types_config + table access_types (sans RPC). */
async function saveEventAccessConfigDirect(
  eventId: string,
  payload: AccessPayload,
  merged: AccessTypeItem[],
): Promise<void> {
  const { total } = participantTotals(merged);

  const { error: eventError } = await supabase
    .from('events')
    .update({
      access_types_config: payload,
      ...(total > 0 ? { capacity: total } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', eventId);

  if (eventError) throw eventError;

  await syncAccessTypesTable(eventId, payload);
}

/** Enregistre uniquement invités ou équipe sans effacer l'autre groupe. */
export async function saveEventAccessGroupConfig(
  eventId: string,
  group: 'guest' | 'team',
  localRoles: AccessTypeItem[],
): Promise<void> {
  const serverRoles = await loadParticipantRolesFromEvent(eventId);
  const merged = mergeAccessRolesForSave(serverRoles, localRoles, group);
  const payload = buildAccessTypesPayload(merged);

  try {
    await rpcUpdateEventAccessConfig(eventId, payload);
  } catch (rpcError) {
    const msg = getSupabaseMessage(rpcError).toLowerCase();
    if (/forbidden|auth_required|42501|permission denied/i.test(msg)) {
      throw rpcError;
    }
    await saveEventAccessConfigDirect(eventId, payload, merged);
  }
}

export async function rpcPublishExperience(eventId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('publish_experience', { p_event_id: eventId });

  if (error) throw error;
}

export async function rpcArchiveExperience(eventId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('archive_experience', { p_event_id: eventId });

  if (error) throw error;
}

export async function createTicketType(input: {
  eventId: string;
  name: string;
  priceFcfa: number;
  quantity: number;
}): Promise<void> {
  const { createTicketType: createType } = await import('@/services/ticket-types.service');
  await createType({
    eventId: input.eventId,
    code: 'standard',
    name: input.name,
    priceFcfa: input.priceFcfa,
    quantity: input.quantity,
  });
}
