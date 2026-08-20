/** Types Agenda personnel — alignés sur public.user_calendar_events (Phase 3.1). */

export const CALENDAR_EVENT_TYPES = [
  'appointment',
  'meeting',
  'meetup',
  'personal',
  'reminder',
  'invora_event',
] as const;

export type CalendarEventType = (typeof CALENDAR_EVENT_TYPES)[number];

/** Ligne métier (camelCase) — miroir de user_calendar_events. */
export type CalendarEvent = {
  id: string;
  userId: string;
  title: string;
  type: CalendarEventType;
  startAt: string | null;
  endAt: string | null;
  allDay: boolean;
  startDate: string | null;
  endDate: string | null;
  locationName: string | null;
  locationAddress: string | null;
  locationLat: number | null;
  locationLng: number | null;
  notes: string | null;
  reminderMinutes: number | null;
  sourceType: string | null;
  sourceId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateCalendarEventInput = {
  title: string;
  type: CalendarEventType;
  allDay: boolean;
  /** Obligatoire si !allDay — ISO timestamptz */
  startAt?: string | null;
  endAt?: string | null;
  /** Obligatoire si allDay — YYYY-MM-DD (jamais stocké comme minuit UTC) */
  startDate?: string | null;
  endDate?: string | null;
  locationName?: string | null;
  locationAddress?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  notes?: string | null;
  reminderMinutes?: number | null;
  sourceType?: string | null;
  sourceId?: string | null;
};

export type UpdateCalendarEventInput = Partial<CreateCalendarEventInput>;

export type ListCalendarEventsOptions = {
  /** Borne basse ISO pour événements horaires */
  from?: string;
  /** Borne haute ISO pour événements horaires */
  to?: string;
  /** Borne basse DATE (YYYY-MM-DD) pour all-day */
  fromDate?: string;
  /** Borne haute DATE (YYYY-MM-DD) pour all-day */
  toDate?: string;
};

export function isCalendarEventType(value: string): value is CalendarEventType {
  return (CALENDAR_EVENT_TYPES as readonly string[]).includes(value);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Instant de tri uniquement (jamais écrit en base).
 * All-day → midi UTC du jour calendaire pour un ordre stable vs horaires.
 */
export function calendarEventSortMs(event: CalendarEvent): number {
  if (event.allDay) {
    const d = event.startDate?.trim();
    if (!d || !DATE_RE.test(d)) return Number.POSITIVE_INFINITY;
    return Date.parse(`${d}T12:00:00.000Z`);
  }
  if (!event.startAt) return Number.POSITIVE_INFINITY;
  const ms = Date.parse(event.startAt);
  return Number.isFinite(ms) ? ms : Number.POSITIVE_INFINITY;
}

export function sortCalendarEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => {
    const da = calendarEventSortMs(a);
    const db = calendarEventSortMs(b);
    if (da !== db) return da - db;
    return a.title.localeCompare(b.title, 'fr');
  });
}

export function filterCalendarEvents(
  events: CalendarEvent[],
  options?: ListCalendarEventsOptions,
): CalendarEvent[] {
  if (!options) return events;
  const { from, to, fromDate, toDate } = options;

  return events.filter((e) => {
    if (e.allDay) {
      const d = e.startDate;
      if (!d) return false;
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    }
    const at = e.startAt;
    if (!at) return false;
    if (from && at < from) return false;
    if (to && at > to) return false;
    return true;
  });
}

/** Validation client légère — SQL reste la source finale. */
export function validateCalendarEventInput(
  input: CreateCalendarEventInput | UpdateCalendarEventInput,
  mode: 'create' | 'update',
): void {
  if (mode === 'create' || input.title !== undefined) {
    const title = input.title?.trim() ?? '';
    if (!title) throw new Error('Le titre est obligatoire.');
  }

  if (mode === 'create' || input.type !== undefined) {
    if (!input.type || !isCalendarEventType(input.type)) {
      throw new Error('Type d’événement invalide.');
    }
  }

  const allDay = input.allDay;
  if (mode === 'create') {
    if (typeof allDay !== 'boolean') throw new Error('allDay est obligatoire.');
    assertScheduleShape(input as CreateCalendarEventInput);
  } else if (allDay !== undefined) {
    assertScheduleShape({
      title: input.title ?? 'x',
      type: (input.type as CalendarEventType) ?? 'personal',
      allDay,
      startAt: input.startAt,
      endAt: input.endAt,
      startDate: input.startDate,
      endDate: input.endDate,
    });
  } else if (
    input.startAt !== undefined ||
    input.endAt !== undefined ||
    input.startDate !== undefined ||
    input.endDate !== undefined
  ) {
    // Patch partiel sans bascule allDay — contrôles locaux minimaux
    if (input.startAt != null && input.endAt != null && input.endAt < input.startAt) {
      throw new Error('La fin doit être après le début.');
    }
    if (input.startDate != null && input.endDate != null && input.endDate < input.startDate) {
      throw new Error('La date de fin doit être après la date de début.');
    }
  }

  assertCoords(input.locationLat, input.locationLng);

  if (input.reminderMinutes != null && input.reminderMinutes < 0) {
    throw new Error('Le rappel ne peut pas être négatif.');
  }

  const hasSourceType = input.sourceType != null && String(input.sourceType).trim() !== '';
  const hasSourceId = input.sourceId != null && String(input.sourceId).trim() !== '';
  if (hasSourceType !== hasSourceId) {
    throw new Error('sourceType et sourceId doivent être fournis ensemble.');
  }
}

function assertScheduleShape(input: CreateCalendarEventInput): void {
  if (input.allDay) {
    const startDate = input.startDate?.trim() ?? '';
    if (!DATE_RE.test(startDate)) {
      throw new Error('Une date de début (JJ calendaire) est obligatoire pour un événement journée.');
    }
    if (input.startAt != null || input.endAt != null) {
      throw new Error('Un événement journée ne doit pas avoir d’heure (start_at / end_at).');
    }
    const endDate = input.endDate?.trim();
    if (endDate && endDate < startDate) {
      throw new Error('La date de fin doit être après la date de début.');
    }
  } else {
    if (!input.startAt?.trim()) {
      throw new Error('Une heure de début est obligatoire.');
    }
    if (input.startDate != null || input.endDate != null) {
      throw new Error('Un événement horaire ne doit pas avoir start_date / end_date.');
    }
    if (input.endAt != null && input.endAt < input.startAt) {
      throw new Error('La fin doit être après le début.');
    }
  }
}

function assertCoords(lat?: number | null, lng?: number | null): void {
  const hasLat = lat != null;
  const hasLng = lng != null;
  if (hasLat !== hasLng) {
    throw new Error('Latitude et longitude doivent être fournies ensemble.');
  }
  if (hasLat && (lat! < -90 || lat! > 90)) {
    throw new Error('Latitude invalide.');
  }
  if (hasLng && (lng! < -180 || lng! > 180)) {
    throw new Error('Longitude invalide.');
  }
}
