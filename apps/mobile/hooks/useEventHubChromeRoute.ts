import { useGlobalSearchParams, useSegments } from 'expo-router';
import {
  eventHubRouteSegment,
  isEventHubChromeSegments,
} from '@/lib/event-hub-chrome';

/** True dans le hub d’un événement (pas la liste, pas la création). */
export function useEventHubChromeRoute(): boolean {
  const segments = useSegments();
  return isEventHubChromeSegments(segments as string[]);
}

export function useEventHubChromeEventId(): string {
  const params = useGlobalSearchParams<{ id?: string }>();
  return String(params.id ?? '');
}

export function useEventHubChromeSegment(): string | null {
  const segments = useSegments();
  return eventHubRouteSegment(segments as string[]);
}
