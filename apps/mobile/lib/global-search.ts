import type { OrganizerEventListItem } from '@/services/events.service';

export type GlobalSearchKind = 'event' | 'guest' | 'ticket' | 'team' | 'partner';

export type GlobalSearchResult = {
  id: string;
  kind: GlobalSearchKind;
  title: string;
  subtitle: string;
  route?: string;
  score: number;
};

const KIND_LABEL: Record<GlobalSearchKind, string> = {
  event: 'Événement',
  guest: 'Invité',
  ticket: 'Billet',
  team: 'Équipe',
  partner: 'Partenaire',
};

export function globalSearchKindLabel(kind: GlobalSearchKind): string {
  return KIND_LABEL[kind];
}

type SearchIndex = {
  events: OrganizerEventListItem[];
  guests: { id: string; eventId: string; eventTitle: string; name: string; phone?: string }[];
};

export function buildSearchIndex(events: OrganizerEventListItem[]): SearchIndex {
  return { events, guests: [] };
}

function scoreMatch(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 50;
  return 0;
}

/** Recherche universelle — index client sur données déjà chargées. */
export function searchGlobal(
  index: SearchIndex,
  query: string,
  limit = 20,
): GlobalSearchResult[] {
  const q = query.trim();
  if (q.length < 2) return [];

  const results: GlobalSearchResult[] = [];

  for (const event of index.events) {
    const score = Math.max(
      scoreMatch(event.title, q),
      scoreMatch(event.location, q),
      scoreMatch(event.dateLabel, q),
    );
    if (score > 0) {
      results.push({
        id: `event-${event.id}`,
        kind: 'event',
        title: event.title,
        subtitle: `${event.universe === 'inviter' ? 'INVITER' : 'VENDRE'} · ${event.dateLabel}`,
        route: `/(tabs)/evenements/${event.id}`,
        score,
      });
    }

    if (event.universe === 'vendre' && scoreMatch('billet', q) > 0) {
      results.push({
        id: `ticket-${event.id}`,
        kind: 'ticket',
        title: `Billets · ${event.title}`,
        subtitle: `${event.analytics.ticketsSold} vendus`,
        route: `/(tabs)/evenements/${event.id}/mes-acces`,
        score: 40,
      });
    }
  }

  for (const guest of index.guests) {
    const score = Math.max(scoreMatch(guest.name, q), scoreMatch(guest.phone ?? '', q));
    if (score > 0) {
      results.push({
        id: `guest-${guest.id}`,
        kind: 'guest',
        title: guest.name,
        subtitle: guest.eventTitle,
        route: `/(tabs)/evenements/${guest.eventId}/mes-acces`,
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
