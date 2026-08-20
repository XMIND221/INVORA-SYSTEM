/**
 * Helpers Phase 7 — quantité / libellés checkout (purs).
 * Les totaux serveur restent source de vérité (calculate_vendre_pricing_quote /
 * initiate_vendre_checkout).
 */

export const CHECKOUT_QTY_MIN = 1;
export const CHECKOUT_QTY_MAX_UNLIMITED = 20;

export function clampCheckoutQuantity(
  requested: number,
  remaining: number | null | undefined,
): number {
  if (!Number.isFinite(requested)) return CHECKOUT_QTY_MIN;
  let q = Math.trunc(requested);
  if (q < CHECKOUT_QTY_MIN) q = CHECKOUT_QTY_MIN;
  if (remaining == null) {
    return Math.min(q, CHECKOUT_QTY_MAX_UNLIMITED);
  }
  const stock = Math.max(0, Math.trunc(remaining));
  if (stock <= 0) return CHECKOUT_QTY_MIN;
  return Math.min(q, stock, CHECKOUT_QTY_MAX_UNLIMITED);
}

export function canIncrementCheckoutQuantity(
  current: number,
  remaining: number | null | undefined,
): boolean {
  const next = current + 1;
  if (remaining == null) return next <= CHECKOUT_QTY_MAX_UNLIMITED;
  return next <= Math.min(remaining, CHECKOUT_QTY_MAX_UNLIMITED);
}

export function validateCheckoutQuantityInput(
  quantity: number,
  remaining: number | null | undefined,
): { ok: true; quantity: number } | { ok: false; reason: string } {
  if (!Number.isFinite(quantity) || !Number.isInteger(quantity)) {
    return { ok: false, reason: 'invalid_quantity' };
  }
  if (quantity < CHECKOUT_QTY_MIN) return { ok: false, reason: 'quantity_below_min' };
  if (quantity > CHECKOUT_QTY_MAX_UNLIMITED) return { ok: false, reason: 'quantity_above_cap' };
  if (remaining != null && quantity > remaining) {
    return { ok: false, reason: 'insufficient_stock' };
  }
  return { ok: true, quantity };
}

/** Total affiché côté client (aperçu). Le serveur recalcule toujours. */
export function previewUnitTimesQuantity(unitFcfa: number, quantity: number): number {
  const u = Number.isFinite(unitFcfa) ? Math.max(0, Math.trunc(unitFcfa)) : 0;
  const q = clampCheckoutQuantity(quantity, null);
  return u * q;
}

export function checkoutPurchaseCtaLabel(input: {
  quantity: number;
  free: boolean;
  submitting?: boolean;
}): string {
  if (input.submitting) return 'Préparation…';
  const q = Math.max(1, Math.trunc(input.quantity));
  if (input.free) {
    return q === 1 ? 'Obtenir mon billet' : `Obtenir ${q} billets`;
  }
  return q === 1 ? 'Acheter 1 billet' : `Acheter ${q} billets`;
}

export function purchaseSuccessCopy(input: {
  quantity: number;
  paid: boolean;
  hasToken: boolean;
}): { title: string; body: string } {
  const q = Math.max(1, Math.trunc(input.quantity));
  const plural = q > 1;
  if (!input.paid) {
    return {
      title: 'Confirmation en cours',
      body: plural
        ? 'Si votre paiement PayTech est confirmé, vos billets seront émis automatiquement sous quelques secondes.'
        : 'Si votre paiement PayTech est confirmé, votre billet sera émis automatiquement sous quelques secondes.',
    };
  }
  return {
    title: 'Paiement confirmé',
    body: plural
      ? input.hasToken
        ? `Vos ${q} billets sont prêts — retrouvez-les individuellement dans votre Wallet.`
        : `Votre achat de ${q} billets est confirmé — ils apparaîtront dans votre Wallet sous quelques secondes.`
      : input.hasToken
        ? 'Votre billet est prêt — retrouvez-le dans votre Wallet.'
        : 'Votre paiement est confirmé — votre billet apparaîtra dans votre Wallet sous quelques secondes.',
  };
}

/**
 * Annote les accès Wallet d’un même événement avec « Billet i/n »
 * lorsque plusieurs billets vendre sont présents (accès individuels).
 */
export function annotateWalletTicketIndexes<
  T extends { eventId: string; passKind?: string; createdAt?: string; accessId: string },
>(accesses: T[]): Array<T & { ticketIndex: number | null; ticketCount: number }> {
  const groups = new Map<string, T[]>();
  for (const a of accesses) {
    if (a.passKind && a.passKind !== 'ticket') {
      continue;
    }
    const list = groups.get(a.eventId) ?? [];
    list.push(a);
    groups.set(a.eventId, list);
  }
  for (const list of groups.values()) {
    list.sort((x, y) => {
      const dx = x.createdAt ? Date.parse(x.createdAt) : 0;
      const dy = y.createdAt ? Date.parse(y.createdAt) : 0;
      if (dx !== dy) return dx - dy;
      return x.accessId.localeCompare(y.accessId);
    });
  }
  return accesses.map((a) => {
    if (a.passKind && a.passKind !== 'ticket') {
      return { ...a, ticketIndex: null, ticketCount: 1 };
    }
    const list = groups.get(a.eventId) ?? [a];
    if (list.length <= 1) return { ...a, ticketIndex: null, ticketCount: 1 };
    const idx = list.findIndex((x) => x.accessId === a.accessId);
    return {
      ...a,
      ticketIndex: idx >= 0 ? idx + 1 : null,
      ticketCount: list.length,
    };
  });
}

export function formatWalletTicketBadge(
  ticketIndex: number | null,
  ticketCount: number,
): string | null {
  if (ticketIndex == null || ticketCount <= 1) return null;
  return `Billet ${ticketIndex}/${ticketCount}`;
}
