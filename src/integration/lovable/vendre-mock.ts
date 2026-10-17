import type { PricingBreakdown, VendreTicketType, TicketingStatus } from '@/types/vendre';

/**
 * Mock offline aligné sur vendre-v3 : +10 % visiteur, 100 % du prix pour le lieu.
 * Jamais utilisé pour un checkout réel.
 */
export const VENDRE_PRICING_FIXTURES: Record<number, PricingBreakdown> = {
  0: { priceFcfa: 0, visitorFeeFcfa: 0, totalFcfa: 0, commissionFcfa: 0, organizerNetFcfa: 0, planCode: 'pro', currency: 'XOF' },
  5000: { priceFcfa: 5000, visitorFeeFcfa: 500, totalFcfa: 5500, commissionFcfa: 500, organizerNetFcfa: 5000, planCode: 'pro', currency: 'XOF' },
  10000: { priceFcfa: 10000, visitorFeeFcfa: 1000, totalFcfa: 11000, commissionFcfa: 1000, organizerNetFcfa: 10000, planCode: 'pro', currency: 'XOF' },
  15000: { priceFcfa: 15000, visitorFeeFcfa: 1500, totalFcfa: 16500, commissionFcfa: 1500, organizerNetFcfa: 15000, planCode: 'pro', currency: 'XOF' },
  25000: { priceFcfa: 25000, visitorFeeFcfa: 2500, totalFcfa: 27500, commissionFcfa: 2500, organizerNetFcfa: 25000, planCode: 'pro', currency: 'XOF' },
  50000: { priceFcfa: 50000, visitorFeeFcfa: 5000, totalFcfa: 55000, commissionFcfa: 5000, organizerNetFcfa: 50000, planCode: 'pro', currency: 'XOF' },
};

export function fixturePricingForPrice(priceFcfa: number): PricingBreakdown {
  const keys = Object.keys(VENDRE_PRICING_FIXTURES)
    .map(Number)
    .sort((a, b) => b - a);
  for (const k of keys) {
    if (priceFcfa >= k) return VENDRE_PRICING_FIXTURES[k]!;
  }
  return VENDRE_PRICING_FIXTURES[0]!;
}

export const MOCK_VENDRE_TICKET_TYPES: VendreTicketType[] = [
  {
    id: 'tt-standard-showcase',
    eventId: 'showcase-06',
    code: 'standard',
    name: 'Standard',
    description: 'Entrée générale',
    priceFcfa: 10000,
    commissionFcfa: 1000,
    organizerNetFcfa: 10000,
    quantity: 200,
    soldCount: 180,
    isActive: true,
    ticketingStatus: 'on_sale',
    productKind: 'billet',
  },
  {
    id: 'tt-vip-showcase',
    eventId: 'showcase-06',
    code: 'vip',
    name: 'VIP',
    description: 'Carré or + lounge',
    priceFcfa: 25000,
    commissionFcfa: 2500,
    organizerNetFcfa: 25000,
    quantity: 100,
    soldCount: 32,
    isActive: true,
    ticketingStatus: 'on_sale',
    productKind: 'billet',
  },
  {
    id: 'tt-premium-showcase',
    eventId: 'showcase-06',
    code: 'premium',
    name: 'Premium',
    description: 'Early access + goodies',
    priceFcfa: 0,
    commissionFcfa: 0,
    organizerNetFcfa: 0,
    quantity: 50,
    soldCount: 0,
    isActive: true,
    ticketingStatus: 'draft',
    productKind: 'billet',
  },
];

export const MOCK_TICKETING_STATUS: Record<string, TicketingStatus> = {
  'showcase-06': 'on_sale',
};

export const DEMO_VENDRE_RECONCILE = {
  userId: 'demo-vendre-user',
  phone: '+33601020304',
  email: 'marc@example.com',
};
