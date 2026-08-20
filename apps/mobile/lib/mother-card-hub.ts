import type { Router } from 'expo-router';
import { inviterDistributionHref, mesAccesHref } from '@/lib/mes-acces-routes';

/** Route canonique Hub Mother Card — onglet Événements. */
export function motherCardHubRoute(eventId: string): `/(tabs)/evenements/${string}` {
  return `/(tabs)/evenements/${eventId}` as `/(tabs)/evenements/${string}`;
}

export function openMotherCardHub(router: Pick<Router, 'push'>, eventId: string) {
  router.push({
    pathname: '/(tabs)/evenements/[id]',
    params: { id: eventId },
  } as never);
}

type InvitationsLinkEvent = {
  id: string;
  metrics: { accesses?: number };
  analytics: { invitationsSent?: number };
};

/** Invités si la liste est vide, sinon Distribution. */
export function invitationsWorkspaceHref(event: InvitationsLinkEvent) {
  const hasGuests =
    (event.metrics.accesses ?? 0) > 0 || (event.analytics.invitationsSent ?? 0) > 0;
  return hasGuests ? inviterDistributionHref(event.id) : mesAccesHref(event.id);
}

export function suiviWorkspaceHref(eventId: string) {
  return `/(tabs)/evenements/${eventId}/statistiques` as const;
}

export function openInvitationsWorkspace(
  router: Pick<Router, 'push'>,
  event: InvitationsLinkEvent,
) {
  router.push(invitationsWorkspaceHref(event) as never);
}

export function openSuiviWorkspace(router: Pick<Router, 'push'>, eventId: string) {
  router.push(suiviWorkspaceHref(eventId) as never);
}
