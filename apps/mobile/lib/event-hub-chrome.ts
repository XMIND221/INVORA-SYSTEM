import { INVITER_DISTRIBUTION_ROUTE } from './mes-acces-routes';
import type { InvoraIconName } from '@/lib/invora-icon-registry';

export type EventHubChromeTabId = 'hub' | 'guests' | 'distribute' | 'social' | 'terrain';

/** Dock hub événement — même rythme que le chrome établissement (5 onglets). */
export const EVENT_HUB_CHROME_TABS: {
  id: EventHubChromeTabId;
  label: string;
  icon: InvoraIconName;
}[] = [
  { id: 'hub', label: 'Hub', icon: 'mother-cards' },
  { id: 'guests', label: 'Invités', icon: 'people' },
  { id: 'distribute', label: 'Envoi', icon: 'megaphone' },
  { id: 'social', label: 'Social', icon: 'image' },
  { id: 'terrain', label: 'Terrain', icon: 'scan' },
];

export function isEventHubChromeSegments(segments: string[]): boolean {
  const eventIdx = segments.findIndex((s) => s === 'evenements');
  if (eventIdx < 0) return false;
  const after = segments[eventIdx + 1];
  if (!after || after === 'create' || after === 'index') return false;
  return true;
}

/** Segment après l’id événement (`mes-acces`, `cartes-sociales`, `mes-acces/distribute`…). */
export function eventHubRouteSegment(segments: string[]): string | null {
  const eventIdx = segments.findIndex((s) => s === 'evenements');
  if (eventIdx < 0) return null;
  const afterId = segments[eventIdx + 2];
  if (!afterId || afterId.startsWith('(')) return null;
  if (afterId === 'mes-acces') {
    const nested = segments[eventIdx + 3];
    if (nested === 'distribute') return INVITER_DISTRIBUTION_ROUTE;
    if (nested) return nested;
    return 'mes-acces';
  }
  return afterId;
}

export function eventHubChromeTabForSegment(segment: string | null): EventHubChromeTabId {
  if (!segment || segment === 'index') return 'hub';
  if (segment === 'cartes-sociales') return 'social';
  if (segment === 'jour-j' || segment === 'scanner' || segment === 'scanner-share') return 'terrain';
  if (segment === INVITER_DISTRIBUTION_ROUTE || segment === 'distribute') return 'distribute';
  if (segment === 'mes-acces' || segment.startsWith('mes-acces/')) {
    return segment.includes('distribute') ? 'distribute' : 'guests';
  }
  return 'hub';
}

export function eventHubChromeHref(eventId: string, tab: EventHubChromeTabId): string {
  if (tab === 'hub') return `/(tabs)/evenements/${eventId}`;
  if (tab === 'guests') return `/(tabs)/evenements/${eventId}/mes-acces`;
  if (tab === 'distribute') return `/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}`;
  if (tab === 'social') return `/(tabs)/evenements/${eventId}/cartes-sociales`;
  return `/(tabs)/evenements/${eventId}/jour-j`;
}
