/** Liens profonds — parcours accès simplifié (inviter) */

import type { MotherCardUniverse } from '@/lib/mother-card';

export type MesAccesTab = 'distribute' | 'guests';

/** Segment Expo — centre de distribution invités & équipe */
export const INVITER_DISTRIBUTION_ROUTE = 'mes-acces/distribute' as const;

export function inviterDistributionHref(
  eventId: string,
  opts?: { code?: string },
): `/(tabs)/evenements/${string}/mes-acces/distribute${string}` {
  const code = opts?.code ? `?code=${encodeURIComponent(opts.code)}` : '';
  return `/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}${code}` as const;
}

export function mesAccesHref(
  eventId: string,
  opts?: { tab?: MesAccesTab; code?: string },
): `/(tabs)/evenements/${string}/mes-acces${string}` {
  if (opts?.tab === 'distribute') {
    return inviterDistributionHref(eventId, { code: opts.code });
  }

  const params = new URLSearchParams();
  if (opts?.tab) params.set('tab', opts.tab);
  if (opts?.code) params.set('code', opts.code);
  const q = params.toString();
  return `/(tabs)/evenements/${eventId}/mes-acces${q ? `?${q}` : ''}` as const;
}

export function mesAccesPendingCount(rows: { issued: number; sent: number }[]): number {
  return rows.reduce((sum, row) => sum + Math.max(0, row.issued - row.sent), 0);
}

export function mesAccesDefaultTab(
  rows: { issued: number; sent: number }[],
  paramTab?: string,
): MesAccesTab {
  if (paramTab === 'distribute' || paramTab === 'guests') return paramTab;
  if (rows.every((r) => r.issued === 0)) return 'guests';
  return 'distribute';
}

/** Segment route hub — Distribution INVITER vs Communication VENDRE */
export function distributionRouteForUniverse(universe: MotherCardUniverse): string {
  return universe === 'inviter' ? INVITER_DISTRIBUTION_ROUTE : 'studio';
}

export function distributionHref(
  eventId: string,
  universe: MotherCardUniverse,
): `/(tabs)/evenements/${string}/${string}` {
  return `/(tabs)/evenements/${eventId}/${distributionRouteForUniverse(universe)}` as const;
}
