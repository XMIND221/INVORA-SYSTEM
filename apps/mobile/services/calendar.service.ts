import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import {
  filterCalendarEvents,
  isCalendarEventType,
  sortCalendarEvents,
  validateCalendarEventInput,
  type CalendarEvent,
  type CalendarEventType,
  type CreateCalendarEventInput,
  type ListCalendarEventsOptions,
  type UpdateCalendarEventInput,
} from '@/lib/calendar-types';

const TABLE = 'user_calendar_events';

function readCoord(row: Record<string, unknown>, ...keys: string[]): number | null {
  for (const key of keys) {
    const v = row[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

function mapRow(row: Record<string, unknown>): CalendarEvent {
  const typeRaw = String(row.type ?? '');
  const type: CalendarEventType = isCalendarEventType(typeRaw) ? typeRaw : 'personal';

  return {
    id: String(row.id),
    userId: String(row.user_id ?? row.userId ?? ''),
    title: String(row.title ?? ''),
    type,
    startAt: (row.start_at as string | null) ?? (row.startAt as string | null) ?? null,
    endAt: (row.end_at as string | null) ?? (row.endAt as string | null) ?? null,
    allDay: Boolean(row.all_day ?? row.allDay),
    startDate: (row.start_date as string | null) ?? (row.startDate as string | null) ?? null,
    endDate: (row.end_date as string | null) ?? (row.endDate as string | null) ?? null,
    locationName:
      (row.location_name as string | null) ?? (row.locationName as string | null) ?? null,
    locationAddress:
      (row.location_address as string | null) ?? (row.locationAddress as string | null) ?? null,
    locationLat: readCoord(row, 'location_lat', 'locationLat'),
    locationLng: readCoord(row, 'location_lng', 'locationLng'),
    notes: (row.notes as string | null) ?? null,
    reminderMinutes:
      row.reminder_minutes != null
        ? Number(row.reminder_minutes)
        : row.reminderMinutes != null
          ? Number(row.reminderMinutes)
          : null,
    sourceType: (row.source_type as string | null) ?? (row.sourceType as string | null) ?? null,
    sourceId:
      row.source_id != null
        ? String(row.source_id)
        : row.sourceId != null
          ? String(row.sourceId)
          : null,
    createdAt: String(row.created_at ?? row.createdAt ?? ''),
    updatedAt: String(row.updated_at ?? row.updatedAt ?? ''),
  };
}

async function requireAuthUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.id) {
    throw new Error('Connectez-vous pour gérer votre agenda.');
  }
  return data.user.id;
}

function toInsertRow(userId: string, input: CreateCalendarEventInput): Record<string, unknown> {
  validateCalendarEventInput(input, 'create');
  const title = input.title.trim();

  if (input.allDay) {
    return {
      user_id: userId,
      title,
      type: input.type,
      all_day: true,
      start_at: null,
      end_at: null,
      start_date: input.startDate!.trim(),
      end_date: input.endDate?.trim() || null,
      location_name: input.locationName?.trim() || null,
      location_address: input.locationAddress?.trim() || null,
      location_lat: input.locationLat ?? null,
      location_lng: input.locationLng ?? null,
      notes: input.notes?.trim() || null,
      reminder_minutes: input.reminderMinutes ?? null,
      source_type: input.sourceType?.trim() || null,
      source_id: input.sourceId?.trim() || null,
    };
  }

  return {
    user_id: userId,
    title,
    type: input.type,
    all_day: false,
    start_at: input.startAt!.trim(),
    end_at: input.endAt?.trim() || null,
    start_date: null,
    end_date: null,
    location_name: input.locationName?.trim() || null,
    location_address: input.locationAddress?.trim() || null,
    location_lat: input.locationLat ?? null,
    location_lng: input.locationLng ?? null,
    notes: input.notes?.trim() || null,
    reminder_minutes: input.reminderMinutes ?? null,
    source_type: input.sourceType?.trim() || null,
    source_id: input.sourceId?.trim() || null,
  };
}

function toUpdatePatch(input: UpdateCalendarEventInput): Record<string, unknown> {
  validateCalendarEventInput(input, 'update');
  const patch: Record<string, unknown> = {};

  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.type !== undefined) patch.type = input.type;
  if (input.notes !== undefined) patch.notes = input.notes?.trim() || null;
  if (input.reminderMinutes !== undefined) patch.reminder_minutes = input.reminderMinutes;
  if (input.locationName !== undefined) patch.location_name = input.locationName?.trim() || null;
  if (input.locationAddress !== undefined) {
    patch.location_address = input.locationAddress?.trim() || null;
  }
  if (input.locationLat !== undefined) patch.location_lat = input.locationLat;
  if (input.locationLng !== undefined) patch.location_lng = input.locationLng;
  if (input.sourceType !== undefined) patch.source_type = input.sourceType?.trim() || null;
  if (input.sourceId !== undefined) patch.source_id = input.sourceId?.trim() || null;

  if (input.allDay === true) {
    patch.all_day = true;
    patch.start_at = null;
    patch.end_at = null;
    if (input.startDate !== undefined) patch.start_date = input.startDate?.trim() || null;
    if (input.endDate !== undefined) patch.end_date = input.endDate?.trim() || null;
  } else if (input.allDay === false) {
    patch.all_day = false;
    patch.start_date = null;
    patch.end_date = null;
    if (input.startAt !== undefined) patch.start_at = input.startAt?.trim() || null;
    if (input.endAt !== undefined) patch.end_at = input.endAt?.trim() || null;
  } else {
    if (input.startAt !== undefined) patch.start_at = input.startAt?.trim() || null;
    if (input.endAt !== undefined) patch.end_at = input.endAt?.trim() || null;
    if (input.startDate !== undefined) patch.start_date = input.startDate?.trim() || null;
    if (input.endDate !== undefined) patch.end_date = input.endDate?.trim() || null;
  }

  return patch;
}

/**
 * Liste les événements agenda du visiteur (RLS own).
 * Tri : all-day via start_date, horaires via start_at (helper dédié).
 */
export async function listCalendarEvents(
  options?: ListCalendarEventsOptions,
): Promise<CalendarEvent[]> {
  const userId = await requireAuthUserId();
  const { data, error } = await supabase.from(TABLE).select('*').eq('user_id', userId);
  if (error) {
    throw new Error(getSupabaseMessage(error) || 'Impossible de charger l’agenda.');
  }
  const mapped = ((data ?? []) as Record<string, unknown>[]).map(mapRow);
  return sortCalendarEvents(filterCalendarEvents(mapped, options));
}

/** Prochains événements (à partir de maintenant / aujourd’hui). */
export async function listUpcomingCalendarEvents(): Promise<CalendarEvent[]> {
  const now = new Date();
  const from = now.toISOString();
  const fromDate = now.toISOString().slice(0, 10);
  return listCalendarEvents({ from, fromDate });
}

export async function getCalendarEvent(id: string): Promise<CalendarEvent | null> {
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(getSupabaseMessage(error) || 'Impossible de charger l’événement.');
  }
  if (!data) return null;
  return mapRow(data as Record<string, unknown>);
}

export async function createCalendarEvent(input: CreateCalendarEventInput): Promise<CalendarEvent> {
  const userId = await requireAuthUserId();
  const row = toInsertRow(userId, input);

  const { data, error } = await supabase.from(TABLE).insert(row).select('*').single();
  if (error) {
    if (error.code === '23505') {
      throw new Error('Cet événement est déjà dans votre agenda.');
    }
    throw new Error(getSupabaseMessage(error) || 'Impossible de créer l’événement.');
  }
  return mapRow(data as Record<string, unknown>);
}

export async function updateCalendarEvent(
  id: string,
  input: UpdateCalendarEventInput,
): Promise<CalendarEvent> {
  await requireAuthUserId();
  const patch = toUpdatePatch(input);
  if (Object.keys(patch).length === 0) {
    const existing = await getCalendarEvent(id);
    if (!existing) throw new Error('Événement introuvable.');
    return existing;
  }

  const { data, error } = await supabase
    .from(TABLE)
    .update(patch)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(getSupabaseMessage(error) || 'Impossible de modifier l’événement.');
  }
  if (!data) {
    throw new Error('Événement introuvable.');
  }
  return mapRow(data as Record<string, unknown>);
}

export async function deleteCalendarEvent(id: string): Promise<void> {
  await requireAuthUserId();
  const { data, error } = await supabase.from(TABLE).delete().eq('id', id).select('id').maybeSingle();
  if (error) {
    throw new Error(getSupabaseMessage(error) || 'Impossible de supprimer l’événement.');
  }
  if (!data) {
    throw new Error('Événement introuvable.');
  }
}

/** Pin INVORA / source — pour éviter les doublons (Phase « Ajouter à mon agenda »). */
export async function findCalendarEventBySource(
  sourceType: string,
  sourceId: string,
): Promise<CalendarEvent | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('source_type', sourceType)
    .eq('source_id', sourceId)
    .maybeSingle();

  if (error) {
    throw new Error(getSupabaseMessage(error) || 'Impossible de vérifier la source agenda.');
  }
  if (!data) return null;
  return mapRow(data as Record<string, unknown>);
}

export type {
  CalendarEvent,
  CalendarEventType,
  CreateCalendarEventInput,
  ListCalendarEventsOptions,
  UpdateCalendarEventInput,
};
