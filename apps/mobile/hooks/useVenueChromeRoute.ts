import { useSegments } from 'expo-router';
import { resolveRouteKey } from '@/lib/navigation-engine';

/** True dans l’espace lieu déjà ouvert (pas la demande ni « créer »). */
export function useVenueChromeRoute(): boolean {
  const segments = useSegments();
  const routeKey = resolveRouteKey(segments);
  return routeKey.startsWith('compte/professionnel/etablissement');
}

export type VenueChromeTabId = 'accueil' | 'acces' | 'vitrine' | 'scanner' | 'profil';

export function venueChromeTabForRoute(routeKey: string): VenueChromeTabId {
  if (routeKey.includes('etablissement/offres')) return 'acces';
  // Vitrine = la page publique du lieu (éditeur) ; les cartes sociales en font partie.
  if (routeKey.includes('etablissement/modifier')) return 'vitrine';
  if (routeKey.includes('etablissement/partager')) return 'vitrine';
  if (routeKey.includes('etablissement/scanner')) return 'scanner';
  if (routeKey.includes('etablissement/profil')) return 'profil';
  return 'accueil';
}

export const VENUE_CHROME_ROUTES: Record<VenueChromeTabId, string> = {
  accueil: '/(tabs)/compte/professionnel/etablissement',
  acces: '/(tabs)/compte/professionnel/etablissement/offres',
  vitrine: '/(tabs)/compte/professionnel/etablissement/modifier',
  scanner: '/(tabs)/compte/professionnel/etablissement/scanner',
  profil: '/(tabs)/compte/professionnel/etablissement/profil',
};
