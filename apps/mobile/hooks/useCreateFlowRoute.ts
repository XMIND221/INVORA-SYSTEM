import { useSegments } from 'expo-router';
import { resolveRouteKey } from '@/lib/navigation-engine';

/** True when the user is inside the Mother Card creation wizard. */
export function useCreateFlowRoute(): boolean {
  const segments = useSegments();
  const routeKey = resolveRouteKey(segments);
  return routeKey.startsWith('evenements/create');
}
