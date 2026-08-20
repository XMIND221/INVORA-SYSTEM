/**
 * Hints INVITER — effet palier volontaire (PDF).
 */
import { INVORA_CREDIT_PRICING, formatFcfa, totalPriceForCredits } from './invora-credits';

const CLIFF_QTY = new Set([100, 151, 301, 501]);

export function inviterCliffHint(quantity: number): string | null {
  const qty = Math.floor(quantity);
  if (!CLIFF_QTY.has(qty)) return null;
  const prev = qty - 1;
  const prevTotal = totalPriceForCredits(prev);
  const total = totalPriceForCredits(qty);
  if (total >= prevTotal) return null;
  return `Palier ${qty}+ : ${formatFcfa(total)} au lieu de ${formatFcfa(prevTotal)} pour ${prev} — baisse volontaire.`;
}

export function inviterNextTierHint(quantity: number): string | null {
  const qty = Math.max(1, Math.floor(quantity));
  const current = INVORA_CREDIT_PRICING.find(
    (t) => qty >= t.minCredits && (t.maxCredits == null || qty <= t.maxCredits),
  );
  if (!current?.maxCredits) return null;
  const next = INVORA_CREDIT_PRICING.find((t) => t.minCredits === current.maxCredits! + 1);
  if (!next) return null;
  const need = next.minCredits - qty;
  if (need <= 0) return null;
  return `Encore ${need} crédit${need > 1 ? 's' : ''} pour ${formatFcfa(next.pricePerCreditFcfa)}/crédit.`;
}
