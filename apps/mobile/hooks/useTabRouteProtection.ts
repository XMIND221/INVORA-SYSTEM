import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { useRole } from '@/contexts/RoleContext';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { resolveRouteKey } from '@/lib/navigation-engine';
import { logSecurityEvent } from '@/services/permissions.service';

/** Redirige automatiquement si la route active n'est pas autorisée pour le rôle. */
export function useTabRouteProtection() {
  const segments = useSegments();
  const router = useRouter();
  const { canAccess, defaultHome, loading } = useRole();
  const resolvedNav = useResolvedNavigation();
  const motherCardsTabVisible = resolvedNav.tabs.some((t) => t.id === 'evenements');

  useEffect(() => {
    if (loading) return;
    const routeKey = resolveRouteKey(segments);
    if (!routeKey || routeKey === 'accueil' || routeKey === 'compte') return;

    if (routeKey.startsWith('evenements/create')) {
      if (!canAccess(routeKey)) {
        void logSecurityEvent('route_denied', { route: routeKey });
        router.replace(defaultHome as never);
      }
      return;
    }

    // Hub / liste — si l'onglet Mother Cards est visible, ne pas renvoyer à l'accueil (RLS côté data)
    if (routeKey.startsWith('evenements') && motherCardsTabVisible) {
      return;
    }

    if (!canAccess(routeKey)) {
      void logSecurityEvent('route_denied', { route: routeKey });
      router.replace(defaultHome as never);
    }
  }, [segments, canAccess, defaultHome, loading, router, motherCardsTabVisible]);
}
