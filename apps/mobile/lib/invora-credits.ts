/** 1 crédit = 1 accès. */
export const INVORA_CREDIT_RULE = {
  creditsPerDistributedAccess: 1,
  currency: 'FCFA',
} as const;

/**
 * Siège scanner Sécurité (événement / INV-SEC).
 * Prix produit fixe 1 000 FCFA — 1 crédit wallet.
 */
export const SECURITY_SCANNER_SEAT_FCFA = 1000;
export const SECURITY_SCANNER_SEAT_CREDITS = 1;

/**
 * Siège scanner FALCON (établissement / INV-FAL).
 * Prix produit fixe 2 000 FCFA — 1 crédit wallet.
 */
export const FALCON_SCANNER_SEAT_FCFA = 2000;
export const FALCON_SCANNER_SEAT_CREDITS = 1;

export function scannerSeatTariff(isVenue: boolean): { fcfa: number; credits: number } {
  return isVenue
    ? { fcfa: FALCON_SCANNER_SEAT_FCFA, credits: FALCON_SCANNER_SEAT_CREDITS }
    : { fcfa: SECURITY_SCANNER_SEAT_FCFA, credits: SECURITY_SCANNER_SEAT_CREDITS };
}


export type CreditPricingTier = {
  minCredits: number;
  maxCredits: number | null;
  pricePerCreditFcfa: number;
};

/** Grille INVITER — affichage uniquement. Le serveur (inviter_total) est la source de vérité. */
export const INVORA_CREDIT_PRICING: CreditPricingTier[] = [
  { minCredits: 1, maxCredits: 15, pricePerCreditFcfa: 950 },
  { minCredits: 16, maxCredits: 30, pricePerCreditFcfa: 900 },
  { minCredits: 31, maxCredits: 99, pricePerCreditFcfa: 875 },
  { minCredits: 100, maxCredits: 150, pricePerCreditFcfa: 870 },
  { minCredits: 151, maxCredits: 300, pricePerCreditFcfa: 865 },
  { minCredits: 301, maxCredits: 500, pricePerCreditFcfa: 863 },
  { minCredits: 501, maxCredits: null, pricePerCreditFcfa: 862 },
];

export type InvoraCreditBalance = {
  purchased: number;
  used: number;
  /** Hold actif (réserves non encore claimées). */
  reserved: number;
  /** Disponible = achetés − consommés − réservés. */
  remaining: number;
  /** Compte QA : recharge instantanée sans PayTech. */
  canClaimTestCredits?: boolean;
};

export function pricePerCreditForQuantity(quantity: number): number {
  const qty = Math.max(1, Math.floor(quantity));
  const tier =
    INVORA_CREDIT_PRICING.find(
      (t) => qty >= t.minCredits && (t.maxCredits == null || qty <= t.maxCredits),
    ) ?? INVORA_CREDIT_PRICING[INVORA_CREDIT_PRICING.length - 1]!;
  return tier.pricePerCreditFcfa;
}

export function totalPriceForCredits(quantity: number): number {
  const qty = Math.max(0, Math.floor(quantity));
  if (qty === 0) return 0;
  return qty * pricePerCreditForQuantity(qty);
}

/** Plus grand nombre d'accès dont le total grille tient dans le budget. */
export function accessCountForBudget(budgetFcfa: number): {
  count: number;
  totalFcfa: number;
  unitFcfa: number;
} {
  const budget = Math.max(0, Math.floor(budgetFcfa));
  if (budget < pricePerCreditForQuantity(1)) {
    return { count: 0, totalFcfa: 0, unitFcfa: 0 };
  }
  let lo = 1;
  let hi = 20000;
  let count = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (totalPriceForCredits(mid) <= budget) {
      count = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return {
    count,
    totalFcfa: totalPriceForCredits(count),
    unitFcfa: count > 0 ? pricePerCreditForQuantity(count) : 0,
  };
}

/** Prix affiché à la création : accès et badges sur la grille, scanner au tarif du siège. */
export function inviterEstimateFcfa(input: {
  guestPlaces: number;
  badgeQty: number;
  scannerQty?: number;
}): number {
  const billed = inviterBilledCredits(input);
  const unit = billed.gridUnits > 0 ? pricePerCreditForQuantity(billed.gridUnits) : 0;
  return billed.gridUnits * unit + Math.max(0, input.scannerQty ?? 0) * SECURITY_SCANNER_SEAT_FCFA;
}

export function formatFcfa(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

export function formatCredits(value: number): string {
  return Math.max(0, Math.floor(value)).toLocaleString('fr-FR');
}

export type CreditHealth = 'empty' | 'low' | 'medium' | 'healthy';

export function getCreditUsageStats(balance: InvoraCreditBalance) {
  const total =
    balance.purchased > 0
      ? balance.purchased
      : Math.max(0, balance.used + balance.reserved + balance.remaining);
  const usedPct = total > 0 ? Math.min(100, Math.round((balance.used / total) * 100)) : 0;
  const remainingPct = total > 0 ? Math.min(100, Math.round((balance.remaining / total) * 100)) : 0;

  let health: CreditHealth = 'healthy';
  if (balance.remaining <= 0) health = 'empty';
  else if (balance.remaining <= 5) health = 'low';
  else if (balance.remaining <= 15) health = 'medium';

  return { total, usedPct, remainingPct, health };
}

export function creditHealthMessage(health: CreditHealth): string | null {
  switch (health) {
    case 'empty':
      return 'Solde épuisé — les invités ne peuvent plus réclamer leur accès. Rechargez.';
    case 'low':
      return 'Solde faible — rechargez avant que les invités ouvrent leur carte (1 carte = 1 crédit).';
    case 'medium':
      return 'Solde modéré — un crédit part quand l’invité ouvre sa carte.';
    default:
      return null;
  }
}

export function computeCreditBalance(
  purchased: number,
  used: number,
  reserved = 0,
): InvoraCreditBalance {
  const safePurchased = Math.max(0, Math.floor(purchased));
  const safeUsed = Math.max(0, Math.floor(used));
  const safeReserved = Math.max(0, Math.floor(reserved));
  return {
    purchased: safePurchased,
    used: safeUsed,
    reserved: safeReserved,
    remaining: Math.max(0, safePurchased - safeUsed - safeReserved),
    canClaimTestCredits: false,
  };
}

export function creditsRequiredForDistribution(accessCount: number): number {
  return Math.max(0, Math.floor(accessCount)) * INVORA_CREDIT_RULE.creditsPerDistributedAccess;
}

/** Badges équipe hors scanner — même unité que les accès (1 = 1 crédit). */
export function teamBadgeQuantity(
  roles: { code: string; quantity: number }[] | undefined,
): number {
  return (roles ?? [])
    .filter((r) => r.code !== 'scanner')
    .reduce((sum, r) => sum + Math.max(0, r.quantity), 0);
}

export function scannerSeatQuantity(
  roles: { code: string; quantity: number }[] | undefined,
): number {
  return Math.max(0, roles?.find((r) => r.code === 'scanner')?.quantity ?? 0);
}

/**
 * INVITER — accès et badges sur la grille ; scanner = 1 crédit / siège (tarif dédié).
 */
export function inviterBilledCredits(input: {
  guestPlaces: number;
  badgeQty: number;
  scannerQty?: number;
}): { gridUnits: number; walletCredits: number } {
  const gridUnits = creditsRequiredForDistribution(
    Math.max(0, input.guestPlaces) + Math.max(0, input.badgeQty),
  );
  return {
    gridUnits,
    walletCredits: gridUnits + Math.max(0, input.scannerQty ?? 0),
  };
}

/** Création rapide : 2 crédits / invitation (atelier : 1). Scanner inchangé. */
export const BRIEF_PLACE_CREDIT_MULTIPLIER = 2;

/**
 * Frais fixes de création rapide. Une fois par commande, jamais × invitations.
 * Ce n'est pas un crédit : le webhook ne doit pas l'ajouter au wallet.
 */
export const BRIEF_ORDER_FEE_FCFA = 2000;

export function briefBilledCredits(input: {
  guestPlaces: number;
  badgeQty: number;
  scannerQty?: number;
}): {
  atelierCredits: number;
  walletCredits: number;
  surcharge: number;
  /** Toujours 2 000, une fois, quel que soit le nombre d'invitations ou de badges. */
  fixedFeeFcfa: number;
  /** Valeur catalogue des crédits consommés, au palier de cette quantité. */
  catalogFcfa: number;
  /** Catalogue des crédits + frais fixes. Les crédits restent un débit de wallet. */
  orderTotalFcfa: number;
} {
  const atelier = inviterBilledCredits(input);
  const places = Math.max(0, Math.floor(input.guestPlaces));
  const surcharge = places * (BRIEF_PLACE_CREDIT_MULTIPLIER - 1);
  const walletCredits = atelier.walletCredits + surcharge;
  const catalogFcfa = totalPriceForCredits(walletCredits);
  return {
    atelierCredits: atelier.walletCredits,
    walletCredits,
    surcharge,
    fixedFeeFcfa: BRIEF_ORDER_FEE_FCFA,
    catalogFcfa,
    orderTotalFcfa: catalogFcfa + BRIEF_ORDER_FEE_FCFA,
  };
}

/** Crédits manquants pour couvrir `needed` accès (0 = suffisant). */
export function creditShortfall(remaining: number, needed: number): number {
  return Math.max(0, Math.floor(needed) - Math.max(0, Math.floor(remaining)));
}

/** Phrase simple pour Awa : on bloque, on retire à l’ouverture de la carte. */
export function creditHoldPlainMessage(needed: number, remaining?: number): string {
  const n = Math.max(0, Math.floor(needed));
  const places = `${n} place${n > 1 ? 's' : ''}`;
  const credits = `${formatCredits(n)} crédit${n > 1 ? 's' : ''}`;
  const solde =
    remaining == null
      ? ''
      : ` Solde actuel : ${formatCredits(remaining)} crédit${remaining > 1 ? 's' : ''}.`;
  return `On bloque ${credits} pour ${places}. On les retire seulement quand l’invité ouvre sa carte.${solde}`;
}

export function creditGateMessage(input: {
  remaining: number;
  needed: number;
}): { ok: boolean; title: string; body: string } {
  const short = creditShortfall(input.remaining, input.needed);
  if (short <= 0) {
    return {
      ok: true,
      title: 'Crédits OK',
      body: creditHoldPlainMessage(input.needed, input.remaining),
    };
  }
  return {
    ok: false,
    title: 'Crédits insuffisants',
    body: `Il manque ${formatCredits(short)} crédit${short > 1 ? 's' : ''} pour ${formatCredits(input.needed)} place${input.needed > 1 ? 's' : ''}. Solde : ${formatCredits(input.remaining)}. Rechargez dans Compte → Crédits.`,
  };
}

export function formatPricingTierLabel(tier: CreditPricingTier): string {
  if (tier.maxCredits == null) {
    return `${tier.minCredits}+ crédits · ${formatFcfa(tier.pricePerCreditFcfa)}/crédit`;
  }
  if (tier.minCredits === tier.maxCredits) {
    return `${tier.minCredits} crédit${tier.minCredits > 1 ? 's' : ''} · ${formatFcfa(tier.pricePerCreditFcfa)}/crédit`;
  }
  return `${tier.minCredits} à ${tier.maxCredits} crédits · ${formatFcfa(tier.pricePerCreditFcfa)}/crédit`;
}

/** Libellé moyen de paiement PayTech (Wave, Orange Money, carte…). */
export function formatPaymentMethodLabel(method: string | null | undefined): string {
  if (!method?.trim()) return 'Bictorys';
  const normalized = method.trim().toLowerCase();
  if (normalized.includes('wave')) return 'Wave';
  if (normalized.includes('orange') || normalized.includes('om')) return 'Orange Money';
  if (normalized.includes('card') || normalized.includes('carte') || normalized.includes('visa') || normalized.includes('master')) {
    return 'Carte bancaire';
  }
  if (normalized === 'paytech' || normalized === 'bictorys') return 'Bictorys';
  return method.trim();
}
