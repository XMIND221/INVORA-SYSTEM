import {
  AGENDA_TYPE_LABEL,
  agendaTypeTone,
  formatAgendaEventDate,
  formatAgendaEventTime,
} from '@/lib/agenda-display';
import { calendarEventSortMs, type CalendarEvent } from '@/lib/calendar-types';
import type { WalletAccess } from '@/types/wallet';

/** Source DB future pour pins explicites (pas d’auto-insert en 3.5). */
export const AGENDA_WALLET_SOURCE_TYPE = 'event';

export type AgendaItemOrigin = 'personal' | 'wallet';

export type AgendaItem = {
  key: string;
  origin: AgendaItemOrigin;
  title: string;
  typeLabel: string;
  typeTone: 'accent' | 'neutral' | 'warning' | 'success';
  allDay: boolean;
  dateLabel: string;
  timeLabel: string;
  place: string | null;
  /** Instant de tri (ms). */
  sortMs: number;
  /** Jour calendaire device pour buckets liste / grille. */
  day: Date | null;
  /** Navigation détail agenda personnel. */
  personalEventId?: string;
  /** Navigation pass Wallet. */
  walletAccessId?: string;
  /** Sous-libellé type billet (ex. VIP). */
  accessTypeLabel?: string | null;
};

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function parsePersonalDay(event: CalendarEvent): Date | null {
  if (event.allDay) {
    if (!event.startDate) return null;
    return new Date(`${event.startDate}T12:00:00`);
  }
  if (!event.startAt) return null;
  const d = new Date(event.startAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatWalletDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Date inconnue';
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function formatWalletTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Heure inconnue';
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function walletTypeLabel(access: WalletAccess): string {
  return access.passKind === 'ticket' ? 'Billet INVORA' : 'Pass INVORA';
}

function isEligibleWalletAccess(access: WalletAccess): boolean {
  if (!access.eventId?.trim() || !access.eventTitle?.trim()) return false;
  if (!access.eventDate?.trim()) return false;
  if (access.status === 'cancelled' || access.status === 'refunded') return false;
  return true;
}

function walletRank(access: WalletAccess): number {
  switch (access.walletTab) {
    case 'today':
      return 0;
    case 'upcoming':
      return 1;
    case 'used':
      return 2;
    case 'expired':
      return 3;
    default:
      return 4;
  }
}

/** Un accès représentatif par eventId (multi-billets → une ligne agenda). */
export function pickWalletAccessesForAgenda(accesses: WalletAccess[]): WalletAccess[] {
  const byEvent = new Map<string, WalletAccess>();

  for (const access of accesses) {
    if (!isEligibleWalletAccess(access)) continue;
    const existing = byEvent.get(access.eventId);
    if (!existing) {
      byEvent.set(access.eventId, access);
      continue;
    }
    const ra = walletRank(access);
    const rb = walletRank(existing);
    if (ra < rb) {
      byEvent.set(access.eventId, access);
      continue;
    }
    if (ra === rb && access.passKind === 'ticket' && existing.passKind !== 'ticket') {
      byEvent.set(access.eventId, access);
    }
  }

  return [...byEvent.values()];
}

function pinnedEventIds(personal: CalendarEvent[]): Set<string> {
  const ids = new Set<string>();
  for (const e of personal) {
    if (!e.sourceId) continue;
    if (e.sourceType === AGENDA_WALLET_SOURCE_TYPE || e.type === 'invora_event') {
      ids.add(e.sourceId);
    }
  }
  return ids;
}

function personalToItem(event: CalendarEvent): AgendaItem {
  const day = parsePersonalDay(event);
  return {
    key: `personal:${event.id}`,
    origin: 'personal',
    title: event.title,
    typeLabel: AGENDA_TYPE_LABEL[event.type] ?? 'Événement',
    typeTone: agendaTypeTone(event.type),
    allDay: event.allDay,
    dateLabel: formatAgendaEventDate(event),
    timeLabel: formatAgendaEventTime(event),
    place: event.locationName || event.locationAddress || null,
    sortMs: calendarEventSortMs(event),
    day,
    personalEventId: event.id,
  };
}

function walletToItem(access: WalletAccess): AgendaItem {
  const start = access.eventDate!;
  const d = new Date(start);
  const day = Number.isNaN(d.getTime()) ? null : d;
  const sortMs = Number.isFinite(Date.parse(start)) ? Date.parse(start) : Number.POSITIVE_INFINITY;

  return {
    key: `wallet:${access.eventId}`,
    origin: 'wallet',
    title: access.eventTitle,
    typeLabel: walletTypeLabel(access),
    typeTone: 'accent',
    allDay: false,
    dateLabel: formatWalletDate(start),
    timeLabel: formatWalletTime(start),
    place: access.eventLocation?.trim() || null,
    sortMs,
    day,
    walletAccessId: access.accessId,
    accessTypeLabel: access.accessTypeLabel || access.accessType || null,
  };
}

/**
 * Fusion client-only : événements personnels + accès Wallet réels.
 * Aucun insert dans user_calendar_events.
 */
export function mergeAgendaItems(
  personal: CalendarEvent[],
  walletAccesses: WalletAccess[],
): AgendaItem[] {
  const pinned = pinnedEventIds(personal);
  const personalItems = personal.map(personalToItem);

  const walletItems = pickWalletAccessesForAgenda(walletAccesses)
    .filter((a) => !pinned.has(a.eventId))
    .map(walletToItem);

  return [...personalItems, ...walletItems].sort((a, b) => {
    if (a.sortMs !== b.sortMs) return a.sortMs - b.sortMs;
    return a.title.localeCompare(b.title, 'fr');
  });
}

export function agendaItemDayKey(item: AgendaItem): string | null {
  if (!item.day) return null;
  const d = startOfDay(item.day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
