import {
  SECURITY_SCANNER_SEAT_FCFA,
  inviterBilledCredits,
  pricePerCreditForQuantity,
  scannerSeatQuantity,
  teamBadgeQuantity,
} from '@/lib/invora-credits';

type RoleLike = { code: string; quantity: number; group?: 'guest' | 'team'; enabled?: boolean };

export type InviterOrder = {
  /** Accès invités (cartes). */
  guestPlaces: number;
  /** Badges équipe hors scanner — même grille que les accès. */
  badgeQty: number;
  /** Sièges Agent scanner — tarif fixe, hors grille. */
  scannerQty: number;
  /** Unités sur la grille dégressive (accès + badges). */
  gridUnits: number;
  /** Crédits réservés au wallet (grille + scanners). */
  walletCredits: number;
  /** Prix unitaire de la grille pour ce volume. */
  unitFcfa: number;
  /** Prix total affiché. */
  totalFcfa: number;
};

/**
 * Commande « Inviter » : SEULE source du prix et des crédits, de l’étape
 * Accès à la publication. Les invités ne sont comptés qu’une fois : les
 * badges ne prennent que les rôles d’équipe.
 */
export function inviterOrder(input: {
  guestPlaces: number;
  teamRoles: RoleLike[] | undefined;
}): InviterOrder {
  const team = (input.teamRoles ?? []).filter(
    (r) => (r.group ?? 'team') === 'team' && r.enabled !== false && r.quantity > 0,
  );
  const guestPlaces = Math.max(0, Math.floor(input.guestPlaces));
  const badgeQty = teamBadgeQuantity(team);
  const scannerQty = scannerSeatQuantity(team);
  const billed = inviterBilledCredits({ guestPlaces, badgeQty, scannerQty });
  const unitFcfa = billed.gridUnits > 0 ? pricePerCreditForQuantity(billed.gridUnits) : 0;
  return {
    guestPlaces,
    badgeQty,
    scannerQty,
    gridUnits: billed.gridUnits,
    walletCredits: billed.walletCredits,
    unitFcfa,
    totalFcfa: billed.gridUnits * unitFcfa + scannerQty * SECURITY_SCANNER_SEAT_FCFA,
  };
}

/** Même calcul à partir de tous les rôles du brouillon (invités + équipe). */
export function inviterOrderFromRoles(roles: RoleLike[] | undefined): InviterOrder {
  const all = (roles ?? []).filter((r) => r.enabled !== false && r.quantity > 0);
  const guestPlaces = all.filter((r) => r.group === 'guest').reduce((s, r) => s + r.quantity, 0);
  return inviterOrder({ guestPlaces, teamRoles: all.filter((r) => r.group === 'team') });
}
