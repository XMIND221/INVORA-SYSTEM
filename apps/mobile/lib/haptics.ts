/** Retour haptique — désactivé (feedback visuel uniquement). */
function vibrate(_ms: number | number[]) {
  // no-op
}

/** Retour haptique léger — action standard */
export function hapticLight(): void {
  vibrate(0);
}

/** Sélection / navigation */
export function hapticSelection(): void {
  vibrate(0);
}

/** Succès — scan validé, téléchargement, envoi */
export function hapticSuccess(): void {
  vibrate(0);
}

/** Erreur — scan refusé, action impossible */
export function hapticError(): void {
  vibrate(0);
}

/** Avertissement */
export function hapticWarning(): void {
  vibrate(0);
}
