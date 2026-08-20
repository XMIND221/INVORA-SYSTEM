import { supabase } from '@/lib/supabase';
import { AGENDA_WALLET_SOURCE_TYPE } from '@/lib/agenda-merge';
import type { CalendarEvent, CreateCalendarEventInput } from '@/lib/calendar-types';
import {
  createCalendarEvent,
  deleteCalendarEvent,
  findCalendarEventBySource,
} from '@/services/calendar.service';

export type EventPinFields = {
  id: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  location: string | null;
  locationAddress: string | null;
  locationLat: number | null;
  locationLng: number | null;
};

/** Lecture one-shot events — hors enrichissement Wallet métier. */
export async function fetchEventPinFields(eventId: string): Promise<EventPinFields | null> {
  const { data, error } = await supabase
    .from('events')
    .select('id, title, starts_at, ends_at, location, location_address, location_lat, location_lng')
    .eq('id', eventId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Impossible de charger l’événement.');
  }
  if (!data) return null;

  const row = data as {
    id: string;
    title: string;
    starts_at: string | null;
    ends_at: string | null;
    location: string | null;
    location_address: string | null;
    location_lat: number | null;
    location_lng: number | null;
  };

  return {
    id: row.id,
    title: row.title,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    location: row.location,
    locationAddress: row.location_address,
    locationLat: row.location_lat,
    locationLng: row.location_lng,
  };
}

export function buildInvoraPinInput(fields: EventPinFields): CreateCalendarEventInput {
  if (!fields.startsAt?.trim()) {
    throw new Error('Cet événement n’a pas de date de début.');
  }
  return {
    title: fields.title.trim() || 'Événement INVORA',
    type: 'invora_event',
    allDay: false,
    startAt: fields.startsAt,
    endAt: fields.endsAt,
    startDate: null,
    endDate: null,
    locationName: fields.location?.trim() || null,
    locationAddress: fields.locationAddress?.trim() || null,
    locationLat: fields.locationLat,
    locationLng: fields.locationLng,
    notes: null,
    reminderMinutes: null,
    sourceType: AGENDA_WALLET_SOURCE_TYPE,
    sourceId: fields.id,
  };
}

export async function findPinnedInvoraEvent(eventId: string): Promise<CalendarEvent | null> {
  return findCalendarEventBySource(AGENDA_WALLET_SOURCE_TYPE, eventId);
}

export async function pinInvoraEventToAgenda(eventId: string): Promise<CalendarEvent> {
  const existing = await findPinnedInvoraEvent(eventId);
  if (existing) return existing;

  const fields = await fetchEventPinFields(eventId);
  if (!fields) throw new Error('Événement introuvable.');

  try {
    const created = await createCalendarEvent(buildInvoraPinInput(fields));
    const { syncAgendaReminder } = await import('@/services/agenda-reminders.service');
    await syncAgendaReminder(created, { requestPermission: false });
    return created;
  } catch (err) {
    // Course UNIQUE : relire
    const again = await findPinnedInvoraEvent(eventId);
    if (again) return again;
    throw err;
  }
}

export async function unpinInvoraEventFromAgenda(eventId: string): Promise<boolean> {
  const existing = await findPinnedInvoraEvent(eventId);
  if (!existing) return false;
  const { cancelAgendaReminder } = await import('@/services/agenda-reminders.service');
  await cancelAgendaReminder(existing.id);
  await deleteCalendarEvent(existing.id);
  return true;
}
