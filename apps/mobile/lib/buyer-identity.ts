/**
 * Identité acheteur + règles de réservation visiteur.
 * 1 carte = 1 type d’offre (1 QR). Les sièges sont le nombre de personnes sur cette carte.
 */

export function splitBuyerName(full: string): { firstName: string; lastName: string } {
  const trimmed = full.trim().replace(/\s+/g, ' ');
  if (!trimmed) return { firstName: '', lastName: '' };
  const space = trimmed.indexOf(' ');
  if (space < 0) return { firstName: trimmed, lastName: '' };
  return {
    firstName: trimmed.slice(0, space),
    lastName: trimmed.slice(space + 1).trim(),
  };
}

export function composeBuyerHolderName(
  first?: string | null,
  last?: string | null,
  fallback?: string | null,
): string {
  const joined = [first, last]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(' ');
  return joined || fallback?.trim() || 'Visiteur';
}

/** Date affichée sur le ticket : validité de l’offre, sinon ouverture de vente, sinon date du lieu. */
export function reservationPassDateIso(input: {
  validFrom?: string | null;
  saleStartsAt?: string | null;
  eventStartsAt?: string | null;
}): string | null {
  const value =
    input.validFrom?.trim() || input.saleStartsAt?.trim() || input.eventStartsAt?.trim() || '';
  return value || null;
}

export function peopleOnVenueTicketLabel(count = 1, offerName?: string): string {
  const n = Math.max(1, Math.trunc(count));
  const raw = (offerName ?? '').trim();
  const lower = raw.toLowerCase();
  if (/\benfant/.test(lower)) return n === 1 ? '1 enfant' : `${n} enfants`;
  if (/\bgroupe/.test(lower)) return n === 1 ? '1 groupe' : `${n} groupes`;
  if (/\bfamille/.test(lower)) return n === 1 ? '1 famille' : `${n} familles`;
  if (!raw || /\badulte/.test(lower)) return n === 1 ? '1 adulte' : `${n} adultes`;
  return `${n} · ${raw}`;
}

export function checkoutQuantityHint(cards: number, seats?: number): string {
  const c = Math.max(1, Math.trunc(cards));
  if (c === 1) {
    const s = Math.max(1, Math.trunc(seats ?? 1));
    return s === 1
      ? '1 carte, 1 personne, 1 QR. Le stock diminue d’un siège.'
      : `1 carte pour ${s} personnes, 1 QR. Le stock diminue de ${s} sièges.`;
  }
  return `${c} cartes — 1 QR par type d’accès. Le stock diminue selon les personnes de chaque ligne.`;
}

export function ticketPricePassLabel(priceFcfa: number | null | undefined): string | null {
  if (priceFcfa == null || !Number.isFinite(priceFcfa)) return null;
  if (priceFcfa <= 0) return 'ENTRÉE LIBRE';
  return `${Math.round(priceFcfa)} FCFA`;
}
