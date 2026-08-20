import { useGlobalSearchParams, useRouter, useSegments } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { useExperienceHub } from '@/hooks/useExperienceHub';
import {
  isHubRouteAllowedForEvent,
  redirectHubRouteForEvent,
} from '@/lib/event-universe-guard';

const HUB_ROUTE_SEGMENTS = new Set([
  'preparer',
  'jour-j',
  'mes-acces',
  'invitations',
  'invites',
  'billets',
  'participants',
  'badges',
  'pass-digitaux',
  'equipe',
  'collaborateurs',
  'activite',
  'scanner-share',
  'scanner',
  'wallet',
  'partenaires',
  'statistiques',
  'parametres',
  'studio',
  'supports',
]);

function resolveHubRouteSegment(segments: string[]): string | null {
  const eventIdx = segments.findIndex((s) => s === 'evenements');
  if (eventIdx < 0) return null;
  const afterId = segments[eventIdx + 2];
  if (!afterId || afterId.startsWith('(')) return null;
  if (afterId === 'mes-acces') {
    const nested = segments[eventIdx + 3];
    if (nested === 'distribute') return 'mes-acces/distribute';
    if (nested) return nested;
    return 'mes-acces';
  }
  return afterId;
}

/** Redirects legacy hub routes and blocks universe-incompatible paths. */
export function HubRouteGuard() {
  const router = useRouter();
  const segments = useSegments();
  const params = useGlobalSearchParams<{ id?: string }>();
  const eventId = String(params.id ?? '');

  const routeSegment = useMemo(() => resolveHubRouteSegment(segments as string[]), [segments]);
  const inEventHub = !!eventId && !!routeSegment && HUB_ROUTE_SEGMENTS.has(routeSegment.split('/')[0] ?? '');

  const hub = useExperienceHub(inEventHub ? eventId : undefined);

  useEffect(() => {
    if (!inEventHub || !routeSegment || !hub.event) return;

    const redirect = redirectHubRouteForEvent(routeSegment, hub.event);
    if (redirect && redirect !== routeSegment) {
      router.replace(`/(tabs)/evenements/${eventId}/${redirect}` as never);
      return;
    }

    if (!isHubRouteAllowedForEvent(routeSegment, hub.event)) {
      router.replace(`/(tabs)/evenements/${eventId}` as never);
    }
  }, [inEventHub, routeSegment, hub.event, eventId, router]);

  return null;
}
