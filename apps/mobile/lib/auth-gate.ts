/**
 * Routes accessibles sans session. Tout le reste reste privé.
 * Accueil visiteur + Explorer + retour PayTech /billets sont publics.
 * Wallet / Compte / pro / admin restent protégés.
 */
export function isUnauthenticatedRouteAllowed(segments: readonly string[]): boolean {
  const root = segments[0];
  if (!root) return true;

  if (root === 'auth' || root === 'public' || root === 'i' || root === 'legal') {
    return true;
  }

  if (root === 'billets') return true;
  if (root === 'explorer') return true;

  if (root === '(tabs)') {
    const tab = segments[1];
    return tab === 'accueil' || tab === 'explorer' || tab === 'billets';
  }

  return false;
}
