/**
 * Architecture achat ticket Visiteur — paiement branché plus tard.
 * Workflow cible :
 *   Choisir un lieu → Ticket → Paiement → Pass INVORA → Portefeuille
 */

export type TicketPurchaseStep =
  | 'place'
  | 'ticket'
  | 'payment'
  | 'pass_generation'
  | 'wallet';

export type TicketPurchaseDraft = {
  placeId: string | null;
  ticketOfferId: string | null;
  quantity: number;
  /** Réservé PayTech / autre PSP. */
  paymentIntentId: string | null;
  status: 'idle' | 'draft' | 'pending_payment' | 'paid' | 'fulfilled' | 'failed';
};

export const TICKET_PURCHASE_FLOW: TicketPurchaseStep[] = [
  'place',
  'ticket',
  'payment',
  'pass_generation',
  'wallet',
];

export function createEmptyTicketPurchaseDraft(): TicketPurchaseDraft {
  return {
    placeId: null,
    ticketOfferId: null,
    quantity: 1,
    paymentIntentId: null,
    status: 'idle',
  };
}

export function nextTicketPurchaseStep(current: TicketPurchaseStep): TicketPurchaseStep | null {
  const i = TICKET_PURCHASE_FLOW.indexOf(current);
  if (i < 0 || i >= TICKET_PURCHASE_FLOW.length - 1) return null;
  return TICKET_PURCHASE_FLOW[i + 1]!;
}
