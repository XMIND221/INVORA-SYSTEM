import { useSegments } from 'expo-router';
import { resolveRouteKey } from '@/lib/navigation-engine';

/** True when the user is inside the Mother Card creation wizard. */
export function useCreateFlowRoute(): boolean {
  const segments = useSegments();
  const routeKey = resolveRouteKey(segments);
  return routeKey.startsWith('evenements/create');
}

/** Masque la barre d’onglets — création, fiche établissement (évite 3 barres) ou demande pro (navigation fixe). */
export function useHideAppTabBar(): boolean {
  const segments = useSegments();
  const routeKey = resolveRouteKey(segments);
  return (
    routeKey.startsWith('evenements/create') ||
    routeKey.startsWith('explorer/etablissement') ||
    routeKey === 'compte/professionnel/demande' ||
    routeKey === 'compte/professionnel/etablissement/creer'
  );
}
