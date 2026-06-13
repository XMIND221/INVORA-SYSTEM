import type { Router } from 'expo-router';

/** Route canonique Hub Mother Card — toute carte doit y mener */
export function motherCardHubRoute(eventId: string): `/(tabs)/evenements/${string}` {
  return `/(tabs)/evenements/${eventId}` as `/(tabs)/evenements/${string}`;
}

export function openMotherCardHub(router: Pick<Router, 'push'>, eventId: string) {
  router.push({
    pathname: '/(tabs)/evenements/[id]',
    params: { id: eventId },
  } as never);
}
