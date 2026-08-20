/** 1 crédit = 1 accès. */
export const INVORA_CREDIT_RULE = {
  creditsPerDistributedAccess: 1,
  currency: 'FCFA',
} as const;

export type CreditPricingTier = {
  minCredits: number;
  maxCredits: number | null;
  pricePerCreditFcfa: number;
};

/** Grille INVITER — affichage uniquement. Le serveur (inviter_total) est la source de vérité. */
export const INVORA_CREDIT_PRICING: CreditPricingTier[] = [
  { minCredits: 1, maxCredits: 15, pricePerCreditFcfa: 950 },
  { minCredits: 16, maxCredits: 30, pricePerCreditFcfa: 900 },
  { minCredits: 31, maxCredits: 99, pricePerCreditFcfa: 850 },
  { minCredits: 100, maxCredits: 150, pricePerCreditFcfa: 750 },
  { minCredits: 151, maxCredits: 300, pricePerCreditFcfa: 650 },
  { minCredits: 301, maxCredits: 500, pricePerCreditFcfa: 550 },
  { minCredits: 501, maxCredits: null, pricePerCreditFcfa: 300 },
];

export type InvoraCreditBalance = {
  purchased: number;
  used: number;
  /** Hold actif (réserves non encore claimées). */
  reserved: number;
  /** Disponible = achetés − consommés − réservés. */
  remaining: number;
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
      return 'Solde faible — rechargez avant que les invités réclament (1 claim = 1 crédit).';
    case 'medium':
      return 'Solde modéré — le débit se fait à chaque réclamation réussie.';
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
  };
}

export function creditsRequiredForDistribution(accessCount: number): number {
  return Math.max(0, Math.floor(accessCount)) * INVORA_CREDIT_RULE.creditsPerDistributedAccess;
}

/** Crédits manquants pour couvrir `needed` accès (0 = suffisant). */
export function creditShortfall(remaining: number, needed: number): number {
  return Math.max(0, Math.floor(needed) - Math.max(0, Math.floor(remaining)));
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
      body: `${formatCredits(input.remaining)} crédit${input.remaining > 1 ? 's' : ''} disponible${input.remaining > 1 ? 's' : ''}. À la publication, les places sont réservées jusqu’au claim.`,
    };
  }
  return {
    ok: false,
    title: 'Crédits insuffisants',
    body: `Il faut ${formatCredits(input.needed)} crédit${input.needed > 1 ? 's' : ''} libres pour réserver ${formatCredits(input.needed)} place${input.needed > 1 ? 's' : ''} (1 place = 1 crédit). Solde disponible : ${formatCredits(input.remaining)}. Rechargez dans Compte → Crédits.`,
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
  if (!method?.trim()) return 'PayTech';
  const normalized = method.trim().toLowerCase();
  if (normalized.includes('wave')) return 'Wave';
  if (normalized.includes('orange') || normalized.includes('om')) return 'Orange Money';
  if (normalized.includes('card') || normalized.includes('carte') || normalized.includes('visa') || normalized.includes('master')) {
    return 'Carte bancaire';
  }
  if (normalized === 'paytech') return 'PayTech';
  return method.trim();
}
