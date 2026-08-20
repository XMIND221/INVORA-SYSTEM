import { Platform } from 'react-native';
import type { CalendarExportPayload } from '@/lib/calendar-export';
import { openGoogleCalendarExport } from '@/lib/calendar-export';

export type DeviceCalendarResult =
  | { ok: true; mode: 'native' | 'google'; eventId?: string }
  | { ok: false; reason: 'permission' | 'unavailable' | 'error'; message: string };

async function loadCalendar() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-calendar');
  } catch {
    return null;
  }
}

export async function getDeviceCalendarPermission(): Promise<'granted' | 'denied' | 'undetermined' | 'unavailable'> {
  const Calendar = await loadCalendar();
  if (!Calendar) return 'unavailable';
  try {
    const { status } = await Calendar.getCalendarPermissionsAsync();
    if (status === 'granted') return 'granted';
    if (status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'unavailable';
  }
}

async function ensurePermission(): Promise<'granted' | 'denied' | 'undetermined' | 'unavailable'> {
  const Calendar = await loadCalendar();
  if (!Calendar) return 'unavailable';
  try {
    const current = await Calendar.getCalendarPermissionsAsync();
    if (current.status === 'granted') return 'granted';
    const requested = await Calendar.requestCalendarPermissionsAsync();
    if (requested.status === 'granted') return 'granted';
    if (requested.status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'unavailable';
  }
}

async function pickWritableCalendarId(
  Calendar: typeof import('expo-calendar'),
): Promise<string | null> {
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const writable = calendars.filter((c) => c.allowsModifications);
  if (writable.length === 0) return null;
  const preferred =
    writable.find((c) => c.isPrimary) ??
    writable.find((c) => c.source?.name?.toLowerCase().includes('invora') === false) ??
    writable[0];
  return preferred?.id ?? null;
}

/**
 * Ajoute l’événement au calendrier natif (iOS/Android).
 * Web / module absent / permission refusée → fallback Google.
 */
export async function addEventToDeviceCalendar(
  payload: CalendarExportPayload,
  options?: { preferGoogleFallback?: boolean },
): Promise<DeviceCalendarResult> {
  if (Platform.OS === 'web' || options?.preferGoogleFallback) {
    const g = await openGoogleCalendarExport(payload);
    if (g.opened) return { ok: true, mode: 'google' };
    return { ok: false, reason: 'error', message: g.error ?? 'Export impossible.' };
  }

  const Calendar = await loadCalendar();
  if (!Calendar) {
    const g = await openGoogleCalendarExport(payload);
    if (g.opened) return { ok: true, mode: 'google' };
    return { ok: false, reason: 'unavailable', message: 'Calendrier natif indisponible.' };
  }

  const permission = await ensurePermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      reason: 'permission',
      message:
        'Autorisez l’accès au calendrier pour ajouter cet événement sur votre téléphone.',
    };
  }

  try {
    const calendarId = await pickWritableCalendarId(Calendar);
    if (!calendarId) {
      const g = await openGoogleCalendarExport(payload);
      if (g.opened) return { ok: true, mode: 'google' };
      return { ok: false, reason: 'unavailable', message: 'Aucun calendrier modifiable trouvé.' };
    }

    let details: Parameters<typeof Calendar.createEventAsync>[1];

    if (payload.allDay) {
      if (!payload.startDate) {
        return { ok: false, reason: 'error', message: 'Date de début manquante.' };
      }
      const start = new Date(`${payload.startDate}T12:00:00`);
      const endDate = payload.endDate && payload.endDate >= payload.startDate
        ? payload.endDate
        : payload.startDate;
      // All-day : fin exclusive le lendemain de endDate pour les APIs natives
      const end = new Date(`${endDate}T12:00:00`);
      end.setDate(end.getDate() + 1);
      details = {
        title: payload.title,
        startDate: start,
        endDate: end,
        allDay: true,
        location: payload.location ?? undefined,
        notes: payload.notes ?? undefined,
        timeZone: undefined,
      };
    } else {
      if (!payload.startAt) {
        return { ok: false, reason: 'error', message: 'Heure de début manquante.' };
      }
      const start = new Date(payload.startAt);
      const end = payload.endAt
        ? new Date(payload.endAt)
        : new Date(start.getTime() + 2 * 60 * 60 * 1000);
      details = {
        title: payload.title,
        startDate: start,
        endDate: end,
        allDay: false,
        location: payload.location ?? undefined,
        notes: payload.notes ?? undefined,
      };
    }

    const eventId = await Calendar.createEventAsync(calendarId, details);
    return { ok: true, mode: 'native', eventId };
  } catch (err) {
    const g = await openGoogleCalendarExport(payload);
    if (g.opened) return { ok: true, mode: 'google' };
    return {
      ok: false,
      reason: 'error',
      message: err instanceof Error ? err.message : 'Ajout au calendrier impossible.',
    };
  }
}
