import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { INVORA_V1 } from '@/lib/invora-v1';
import {
  canonicalHubRedirect,
  isHubRouteAllowedForUniverse,
} from '@/lib/mode-operating-system';

export function resolveEventUniverse(
  event: Pick<OrganizerEventRecord, 'universe'>,
): MotherCardUniverse {
  if (INVORA_V1.inviterOnly) return 'inviter';
  return event.universe === 'vendre' ? 'vendre' : 'inviter';
}

export function requiredUniverseForHubRoute(route: string): MotherCardUniverse | null {
  if (route === 'mes-acces') return null;
  if (route === 'invitations' || route === 'invites' || route === 'pass-digitaux') return null;
  if (route === 'billets') return 'vendre';
  return null;
}

export function isHubRouteAllowedForEvent(
  route: string,
  event: Pick<OrganizerEventRecord, 'universe'>,
): boolean {
  const universe = resolveEventUniverse(event);
  const required = requiredUniverseForHubRoute(route);
  if (required && universe !== required) return false;
  return isHubRouteAllowedForUniverse(route, universe);
}

export function redirectHubRouteForEvent(
  route: string,
  event: Pick<OrganizerEventRecord, 'universe'>,
): string | null {
  return canonicalHubRedirect(route, resolveEventUniverse(event));
}
