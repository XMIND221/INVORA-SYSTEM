import { Linking, Platform } from 'react-native';
import type { CalendarEvent } from '@/lib/calendar-types';

export type CalendarExportPayload = {
  title: string;
  startAt: string | null;
  endAt: string | null;
  allDay: boolean;
  startDate: string | null;
  endDate: string | null;
  location?: string | null;
  notes?: string | null;
};

export function calendarEventToExportPayload(event: CalendarEvent): CalendarExportPayload {
  return {
    title: event.title,
    startAt: event.startAt,
    endAt: event.endAt,
    allDay: event.allDay,
    startDate: event.startDate,
    endDate: event.endDate,
    location: event.locationName || event.locationAddress,
    notes: event.notes,
  };
}

function googleDateStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/** All-day Google : YYYYMMDD / YYYYMMDD (end exclusive +1 day). */
export function googleAllDayRange(
  startDate: string,
  endDate: string | null,
): { start: string; end: string } {
  const start = startDate.replace(/-/g, '');
  const endRaw = endDate && endDate >= startDate ? endDate : startDate;
  const endExclusive = new Date(`${endRaw}T12:00:00`);
  endExclusive.setDate(endExclusive.getDate() + 1);
  const y = endExclusive.getFullYear();
  const m = String(endExclusive.getMonth() + 1).padStart(2, '0');
  const day = String(endExclusive.getDate()).padStart(2, '0');
  return { start, end: `${y}${m}${day}` };
}

/**
 * URL Google Calendar TEMPLATE (fallback Web / si native indisponible).
 */
export function buildGoogleCalendarUrl(payload: CalendarExportPayload): string {
  const text = encodeURIComponent(payload.title);
  const location = encodeURIComponent(payload.location ?? '');
  const details = encodeURIComponent(payload.notes ?? '');

  let dates: string;
  if (payload.allDay) {
    if (!payload.startDate) throw new Error('Date de début manquante.');
    const range = googleAllDayRange(payload.startDate, payload.endDate);
    dates = `${range.start}/${range.end}`;
  } else {
    if (!payload.startAt) throw new Error('Heure de début manquante.');
    const start = new Date(payload.startAt);
    const end = payload.endAt
      ? new Date(payload.endAt)
      : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    dates = `${googleDateStamp(start)}/${googleDateStamp(end)}`;
  }

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&location=${location}&details=${details}`;
}

export async function openGoogleCalendarExport(
  payload: CalendarExportPayload,
): Promise<{ opened: boolean; error?: string }> {
  try {
    const url = buildGoogleCalendarUrl(payload);
    const can = await Linking.canOpenURL(url);
    if (!can && Platform.OS !== 'web') {
      return { opened: false, error: 'Impossible d’ouvrir Google Calendar.' };
    }
    await Linking.openURL(url);
    return { opened: true };
  } catch (err) {
    return {
      opened: false,
      error: err instanceof Error ? err.message : 'Export Google Calendar impossible.',
    };
  }
}
