import {
  fetchInviterPricingQuote,
  fetchVendrePricingQuote,
} from '@/services/finance.service';
import type { InviterPricingQuote, VendrePricingQuote } from '@/types/finance';

export async function fetchInviterExperienceQuote(
  quantity: number,
  existingCount = 0,
): Promise<InviterPricingQuote> {
  return fetchInviterPricingQuote(quantity, existingCount);
}

export async function fetchVendreExperienceQuote(
  priceFcfa: number,
  quantity = 1,
): Promise<VendrePricingQuote> {
  return fetchVendrePricingQuote(priceFcfa, quantity);
}
