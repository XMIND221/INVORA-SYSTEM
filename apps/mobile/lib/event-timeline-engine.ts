import type { ActivityFeedItem } from '@/types/experience-hub';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { TimelineEntry } from '@/types/event-os';

const KIND_ICON: Record<ActivityFeedItem['kind'], InvoraIconName> = {
  creation: 'sparkles',
  publication: 'sparkles',
  invitation: 'mail',
  sale: 'ticket',
  scan: 'qr-code',
  withdrawal: 'wallet',
  finance: 'cash',
};

function relativeLabel(iso: string): string {
  const diff = Date.now() - Date.parse(iso);
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'À l\'instant';
  if (mins < 60) return `Il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days}j`;
}

export function normalizeEventTimeline(items: ActivityFeedItem[]): TimelineEntry[] {
  return items.map((item) => ({
    ...item,
    icon: KIND_ICON[item.kind] ?? 'ellipse',
    relativeLabel: relativeLabel(item.at),
  }));
}

export const TIMELINE_SECTIONS = [
  'Création',
  'Publication',
  'Invitations',
  'Ventes',
  'Scans',
  'Paiements',
  'Retraits',
  'Partenaires',
] as const;
