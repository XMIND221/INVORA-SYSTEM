/** Évite les doubles signUp/signIn concurrents (double-clic, re-render, StrictMode adjacency). */

let authSubmitInFlight = false;

export function tryAcquireAuthSubmitLock(): boolean {
  if (authSubmitInFlight) {
    console.warn('[INVORA Auth] Soumission ignorée — requête déjà en cours');
    return false;
  }
  authSubmitInFlight = true;
  return true;
}

export function releaseAuthSubmitLock(): void {
  authSubmitInFlight = false;
}
