import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useRole } from '@/contexts/RoleContext';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { INVORA_V1 } from '@/lib/invora-v1';
import { resolveRouteKey } from '@/lib/navigation-engine';
import { logSecurityEvent } from '@/services/permissions.service';

function isEventHubRoute(routeKey: string): boolean {
  if (!routeKey.startsWith('evenements/')) return false;
  const rest = routeKey.slice('evenements/'.length);
  return rest.length > 0 && rest !== 'create' && !rest.startsWith('create/');
}

/** Redirige automatiquement si la route active n'est pas autorisée pour le rôle / espace. */
export function useTabRouteProtection() {
  const segments = useSegments();
  const router = useRouter();
  const { canAccess, defaultHome, loading, permissionsPayload } = useRole();
  const { isVisitor, setExperience, ready: experienceReady } = useInvoraExperience();
  const resolvedNav = useResolvedNavigation();
  const { data: organizerEvents, isLoading: organizerEventsLoading } = useOrganizerEvents();

  useEffect(() => {
    // Au démarrage à froid (lien direct, notification, rechargement), l'espace et la liste
    // d'événements ne sont pas encore chargés : ne rien décider avant, sinon on renvoie à tort vers l'accueil.
    if (loading || !experienceReady) return;
    const routeKey = resolveRouteKey(segments);
    if (!routeKey || routeKey === 'accueil' || routeKey === 'compte') return;
    if (routeKey.startsWith('explorer')) {
      if (!INVORA_V1.venueVisitorLive) {
        if (isVisitor) void setExperience('organisateur', { navigate: false });
        router.replace('/(tabs)/accueil' as never);
        return;
      }
      if (!isVisitor) {
        void setExperience('visiteur', { navigate: false });
      }
      return;
    }

    if (isVisitor) {
      if (
        routeKey.startsWith('evenements') ||
        routeKey.startsWith('invitations') ||
        routeKey.startsWith('statistiques') ||
        routeKey.startsWith('scanner') ||
        routeKey.startsWith('finance') ||
        routeKey.startsWith('compte/credits') ||
        routeKey.startsWith('compte/admin-paiements')
      ) {
        void logSecurityEvent('route_denied', { route: routeKey, reason: 'visitor_space' });
        router.replace('/(tabs)/accueil' as never);
        return;
      }
      if (routeKey.startsWith('explorer') || routeKey.startsWith('wallet')) return;
    } else if (routeKey.startsWith('wallet')) {
      // Organisateur : Mes accès = cartes personnelles (même espace wallet).
      return;
    }

    if (organizerEventsLoading && routeKey.startsWith('evenements')) return;
    const hasOrganizerEvents = (organizerEvents?.length ?? 0) > 0;
    const hasCollaboratorGrants =
      permissionsPayload?.eventCollaborators?.some((g) => g.status === 'accepted') ?? false;
    const motherCardsVisible = resolvedNav.tabs.some((t) => t.id === 'evenements');

    if (routeKey.startsWith('evenements/create')) {
      return;
    }

    if (
      isEventHubRoute(routeKey) &&
      (motherCardsVisible || hasOrganizerEvents || hasCollaboratorGrants)
    ) {
      return;
    }

    if (routeKey === 'evenements' || routeKey === 'evenements/index') {
      if (motherCardsVisible || hasOrganizerEvents || hasCollaboratorGrants) {
        return;
      }
    }

    if (
      routeKey === 'invitations' ||
      routeKey === 'invitations/index' ||
      routeKey === 'statistiques' ||
      routeKey === 'statistiques/index'
    ) {
      if (motherCardsVisible || hasOrganizerEvents) {
        return;
      }
    }

    if (!canAccess(routeKey)) {
      void logSecurityEvent('route_denied', { route: routeKey });
      router.replace(defaultHome as never);
    }
  }, [
    segments,
    canAccess,
    defaultHome,
    loading,
    router,
    resolvedNav.tabs,
    organizerEvents,
    permissionsPayload?.eventCollaborators,
    isVisitor,
    setExperience,
    experienceReady,
    organizerEventsLoading,
  ]);
}
