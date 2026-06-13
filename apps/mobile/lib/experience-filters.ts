import type { OrganizerEventListItem } from '@/services/events.service';
import { computeMotherCardListSummary } from '@/lib/mother-card-list-summary';
import { resolveEventLifecycleStatus } from '@/lib/event-status-engine';

export type ExperienceFilterKey = 'all' | 'active' | 'draft' | 'ended' | 'archived';

export type MotherCardSortKey = 'recent' | 'title' | 'readiness' | 'date';

export const EXPERIENCE_FILTERS: { key: ExperienceFilterKey; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'active', label: 'Actives' },
  { key: 'draft', label: 'Brouillons' },
  { key: 'ended', label: 'Terminées' },
  { key: 'archived', label: 'Archivées' },
];

export const MOTHER_CARD_SORTS: { key: MotherCardSortKey; label: string }[] = [
  { key: 'recent', label: 'Récent' },
  { key: 'title', label: 'Titre' },
  { key: 'readiness', label: 'Readiness' },
  { key: 'date', label: 'Date' },
];

const ACTIVE_STATUSES = new Set(['published', 'live', 'scheduled']);
const DRAFT_STATUSES = new Set(['draft']);
const ENDED_STATUSES = new Set(['ended', 'cancelled']);
const ARCHIVED_STATUSES = new Set(['archived']);

export function filterOrganizerEvents(
  events: OrganizerEventListItem[],
  filter: ExperienceFilterKey,
  search: string,
): OrganizerEventListItem[] {
  const q = search.trim().toLowerCase();
  return events.filter((e) => {
    if (filter === 'active' && !ACTIVE_STATUSES.has(e.status)) return false;
    if (filter === 'draft' && !DRAFT_STATUSES.has(e.status)) return false;
    if (filter === 'ended' && !ENDED_STATUSES.has(e.status)) return false;
    if (filter === 'archived' && !ARCHIVED_STATUSES.has(e.status)) return false;
    if (filter === 'all' && ARCHIVED_STATUSES.has(e.status)) return false;
    if (!q) return true;
    return (
      e.title.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      e.dateLabel.toLowerCase().includes(q)
    );
  });
}

export function sortOrganizerEvents(
  events: OrganizerEventListItem[],
  sortKey: MotherCardSortKey,
): OrganizerEventListItem[] {
  const copy = [...events];
  switch (sortKey) {
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'fr'));
    case 'readiness':
      return copy.sort(
        (a, b) =>
          computeMotherCardListSummary(b).readinessScore -
          computeMotherCardListSummary(a).readinessScore,
      );
    case 'date':
      return copy.sort((a, b) => {
        const ta = a.startsAt ? new Date(a.startsAt).getTime() : 0;
        const tb = b.startsAt ? new Date(b.startsAt).getTime() : 0;
        return tb - ta;
      });
    case 'recent':
    default:
      return copy;
  }
}
