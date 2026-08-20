import type { InvoraCreditBalance } from '@/services/credit-purchase.service';

export type CreditHealth = 'empty' | 'low' | 'medium' | 'healthy';

export function formatCredits(value: number): string {
  return Math.max(0, Math.floor(value)).toLocaleString('fr-FR');
}

export function getCreditUsageStats(balance: InvoraCreditBalance) {
  const total =
    balance.purchased > 0 ? balance.purchased : Math.max(0, balance.used + balance.remaining);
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
      return 'Solde épuisé — rechargez pour continuer à distribuer des accès.';
    case 'low':
      return 'Solde faible — pensez à recharger avant votre prochaine distribution.';
    case 'medium':
      return 'Solde modéré — surveillez votre consommation.';
    default:
      return null;
  }
}
