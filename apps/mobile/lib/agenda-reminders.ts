import type { CalendarEvent } from '@/lib/calendar-types';

/**
 * Calcule l'instant de déclenchement d'un rappel local.
 * Timed : startAt - reminderMinutes.
 * All-day : minuit local de start_date - reminderMinutes.
 * Retourne null si pas de rappel, date invalide, ou fireAt déjà passé.
 */
export function computeAgendaReminderFireAt(
  event: Pick<CalendarEvent, 'allDay' | 'startAt' | 'startDate' | 'reminderMinutes'>,
  now: Date = new Date(),
): Date | null {
  if (event.reminderMinutes == null || event.reminderMinutes < 0) return null;

  let startMs: number;

  if (event.allDay) {
    const d = event.startDate?.trim();
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
    const local = new Date(`${d}T00:00:00`);
    if (Number.isNaN(local.getTime())) return null;
    startMs = local.getTime();
  } else {
    if (!event.startAt?.trim()) return null;
    startMs = Date.parse(event.startAt);
    if (!Number.isFinite(startMs)) return null;
  }

  const fireMs = startMs - event.reminderMinutes * 60_000;
  if (!Number.isFinite(fireMs)) return null;
  if (fireMs <= now.getTime()) return null;

  return new Date(fireMs);
}

export function shouldScheduleAgendaReminder(
  event: Pick<CalendarEvent, 'allDay' | 'startAt' | 'startDate' | 'reminderMinutes'>,
  now: Date = new Date(),
): boolean {
  return computeAgendaReminderFireAt(event, now) != null;
}
