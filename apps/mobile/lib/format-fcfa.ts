/** Affichage uniquement — aucun calcul financier. */
export function formatFcfa(amount: number, currency = 'XOF'): string {
  const formatted = Math.round(amount).toLocaleString('fr-FR');
  return currency === 'XOF' ? `${formatted} FCFA` : `${formatted} ${currency}`;
}
