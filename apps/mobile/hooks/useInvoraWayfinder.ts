import { useMemo } from 'react';
import { useGlobalSearchParams, useSegments } from 'expo-router';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useRole } from '@/contexts/RoleContext';
import {
  useEventHubChromeEventId,
  useEventHubChromeRoute,
  useEventHubChromeSegment,
} from '@/hooks/useEventHubChromeRoute';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import {
  buildGotoCatalog,
  resolveWayfinderCrumbs,
  wayfinderHomeHref,
  type GotoDestination,
  type WayfinderCrumb,
} from '@/lib/invora-wayfinder';
import { resolveRouteKey } from '@/lib/navigation-engine';

export function useInvoraWayfinder(): {
  crumbs: WayfinderCrumb[];
  homeHref: string;
  destinations: GotoDestination[];
  eventId: string;
} {
  const segments = useSegments();
  const params = useGlobalSearchParams<{ id?: string }>();
  const { experience } = useInvoraExperience();
  const { permissionsPayload } = useRole();
  const { data: events } = useOrganizerEvents();
  const routeKey = resolveRouteKey(segments as string[]);
  const inEventHub = useEventHubChromeRoute();
  const eventSegment = useEventHubChromeSegment();
  const hubEventId = useEventHubChromeEventId();
  const eventId = String(params.id ?? hubEventId ?? '');
  const activeEventId = inEventHub ? eventId : '';
  const eventTitle = useMemo(() => {
    if (!activeEventId) return '';
    return events?.find((e) => e.id === activeEventId)?.title ?? '';
  }, [activeEventId, events]);

  const crumbs = useMemo(
    () =>
      resolveWayfinderCrumbs({
        routeKey,
        experience,
        eventId: activeEventId || undefined,
        eventTitle,
        inEventHub,
        eventSegment,
      }),
    [activeEventId, eventSegment, eventTitle, experience, inEventHub, routeKey],
  );

  const isAdmin = permissionsPayload?.availableRoles?.includes('admin') ?? false;
  const destinations = useMemo(
    () =>
      buildGotoCatalog({
        experience,
        eventId: activeEventId || undefined,
        eventTitle,
        isAdmin,
      }),
    [activeEventId, eventTitle, experience, isAdmin],
  );

  return {
    crumbs,
    homeHref: wayfinderHomeHref(experience),
    destinations,
    eventId: activeEventId,
  };
}
