import type { CalendarEvent, CalendarEventType } from '@/lib/calendar-types';
import { dateToIso, parseEssentielDate, timeToHHMM } from '@/lib/create-essentiel-smart';

export const AGENDA_TYPE_LABEL: Record<CalendarEventType, string> = {
  appointment: 'Rendez-vous',
  meeting: 'Réunion',
  meetup: 'Rencontre',
  personal: 'Personnel',
  reminder: 'Rappel',
  invora_event: 'Événement INVORA',
};

/** Types créables depuis le formulaire (pas de pin INVORA ici). */
export const AGENDA_CREATABLE_TYPES: Exclude<CalendarEventType, 'invora_event'>[] = [
  'appointment',
  'meeting',
  'meetup',
  'personal',
  'reminder',
];

export const AGENDA_REMINDER_OPTIONS: { label: string; minutes: number | null }[] = [
  { label: 'Aucun', minutes: null },
  { label: '5 minutes avant', minutes: 5 },
  { label: '15 minutes avant', minutes: 15 },
  { label: '30 minutes avant', minutes: 30 },
  { label: '1 heure avant', minutes: 60 },
  { label: '1 jour avant', minutes: 1440 },
];

export function agendaTypeTone(
  type: CalendarEventType,
): 'accent' | 'neutral' | 'warning' | 'success' {
  switch (type) {
    case 'appointment':
    case 'invora_event':
      return 'accent';
    case 'meetup':
      return 'success';
    case 'reminder':
      return 'warning';
    default:
      return 'neutral';
  }
}

export function formatAgendaEventDate(event: CalendarEvent): string {
  if (event.allDay) {
    if (!event.startDate) return 'Date inconnue';
    const start = new Date(`${event.startDate}T12:00:00`);
    if (!event.endDate || event.endDate === event.startDate) {
      return start.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
    }
    const end = new Date(`${event.endDate}T12:00:00`);
    return `${start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} → ${end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
  }
  if (!event.startAt) return 'Date inconnue';
  const start = new Date(event.startAt);
  return start.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function formatAgendaEventTime(event: CalendarEvent): string {
  if (event.allDay) return 'Toute la journée';
  if (!event.startAt) return 'Heure inconnue';
  const start = new Date(event.startAt);
  const startTxt = start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (!event.endAt) return startTxt;
  const end = new Date(event.endAt);
  const endTxt = end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${startTxt} – ${endTxt}`;
}

export function formatAgendaReminder(minutes: number | null | undefined): string {
  if (minutes == null) return 'Aucun';
  const opt = AGENDA_REMINDER_OPTIONS.find((o) => o.minutes === minutes);
  return opt?.label ?? `${minutes} min avant`;
}

export function formatAgendaDuration(event: CalendarEvent): string | null {
  if (event.allDay) {
    if (!event.startDate) return null;
    if (!event.endDate || event.endDate === event.startDate) return '1 jour';
    const a = new Date(`${event.startDate}T12:00:00`).getTime();
    const b = new Date(`${event.endDate}T12:00:00`).getTime();
    const days = Math.max(1, Math.round((b - a) / 86_400_000) + 1);
    return `${days} jour${days > 1 ? 's' : ''}`;
  }
  if (!event.startAt || !event.endAt) return null;
  const ms = new Date(event.endAt).getTime() - new Date(event.startAt).getTime();
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const mins = Math.round(ms / 60_000);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Combine date YYYY-MM-DD + HH:mm (device local) → ISO TIMESTAMPTZ. */
export function combineLocalDateTime(dateIso: string, hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':');
  const h = Number.parseInt(hRaw ?? '0', 10);
  const m = Number.parseInt(mRaw ?? '0', 10);
  const d = parseEssentielDate(dateIso);
  if (Number.isNaN(d.getTime())) throw new Error('Date invalide.');
  d.setHours(Number.isFinite(h) ? h : 0, Number.isFinite(m) ? m : 0, 0, 0);
  return d.toISOString();
}

export function splitLocalDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return { date: dateToIso(new Date()), time: '09:00' };
  }
  return { date: dateToIso(d), time: timeToHHMM(d) };
}
