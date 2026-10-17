import { useGlobalSearchParams, useRouter, useSegments } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { useExperienceHub } from '@/hooks/useExperienceHub';
import { eventHubRouteSegment } from '@/lib/event-hub-chrome';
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
  'cartes-sociales',
  'supports',
  'plan-de-salle',
  'vorax',
]);

/** Redirects legacy hub routes and blocks universe-incompatible paths. */
export function HubRouteGuard() {
  const router = useRouter();
  const segments = useSegments();
  const params = useGlobalSearchParams<{ id?: string }>();
  const eventId = String(params.id ?? '');

  const routeSegment = useMemo(() => eventHubRouteSegment(segments as string[]), [segments]);
  const inEventHub = !!eventId && !!routeSegment && HUB_ROUTE_SEGMENTS.has(routeSegment.split('/')[0] ?? '');

  const hub = useExperienceHub(inEventHub ? eventId : undefined);

  useEffect(() => {
    if (!inEventHub || !routeSegment || !hub.event) return;

    const redirect = redirectHubRouteForEvent(routeSegment, hub.event);
    if (redirect != null && redirect !== routeSegment) {
      const href =
        redirect === ''
          ? `/(tabs)/evenements/${eventId}`
          : `/(tabs)/evenements/${eventId}/${redirect}`;
      router.replace(href as never);
      return;
    }

    if (!isHubRouteAllowedForEvent(routeSegment, hub.event)) {
      router.replace(`/(tabs)/evenements/${eventId}` as never);
    }
  }, [inEventHub, routeSegment, hub.event, eventId, router]);

  return null;
}
