/**
 * Plan de salle — option par événement, 10 000 FCFA.
 * Hors grille crédits (1 crédit = 1 accès). Absent si l’organisateur ne la choisit pas.
 * Un paiement n’est « confirmé » que si PayTech l’a enregistré, jamais sur un simple tap.
 */

export const SEATING_PLAN_OPTION_FCFA = 10_000;

export type SeatingOptionChoice = 'unset' | 'declined' | 'selected';
export type SeatingPaymentStatus = 'none' | 'awaiting' | 'confirmed' | 'failed';

export type SeatingPlanOption = {
  choice: SeatingOptionChoice;
  paymentStatus: SeatingPaymentStatus;
  paymentTransactionId: string | null;
  paidAt: string | null;
  /** L’organisateur a enregistré une disposition. */
  configured: boolean;
};

export type SeatingInvoiceLine = {
  id: string;
  label: string;
  amountFcfa: number;
  status: 'due' | 'paid' | 'waived';
};

export function defaultSeatingOption(): SeatingPlanOption {
  return {
    choice: 'unset',
    paymentStatus: 'none',
    paymentTransactionId: null,
    paidAt: null,
    configured: false,
  };
}

export function parseSeatingOption(raw: unknown): SeatingPlanOption {
  const base = defaultSeatingOption();
  if (!raw || typeof raw !== 'object') return base;
  const row = raw as Record<string, unknown>;
  const choice = row.choice === 'declined' || row.choice === 'selected' ? row.choice : 'unset';
  const paymentStatus =
    row.paymentStatus === 'awaiting' ||
    row.paymentStatus === 'confirmed' ||
    row.paymentStatus === 'failed'
      ? row.paymentStatus
      : 'none';
  return {
    choice,
    paymentStatus: choice === 'selected' ? paymentStatus : 'none',
    paymentTransactionId:
      typeof row.paymentTransactionId === 'string' ? row.paymentTransactionId : null,
    paidAt: typeof row.paidAt === 'string' ? row.paidAt : null,
    configured: row.configured === true,
  };
}

/** Visible sur l’invitation : choisi, payé (confirmation PayTech) et configuré. */
export function seatingVisibleToGuest(option: SeatingPlanOption): boolean {
  return option.choice === 'selected' && option.paymentStatus === 'confirmed' && option.configured;
}

/** Bloque la distribution seulement si l’option est retenue et pas encore confirmée. */
export function seatingBlocksDistribution(option: SeatingPlanOption): string | null {
  if (option.choice !== 'selected') return null;
  if (option.paymentStatus === 'confirmed') return null;
  if (option.paymentStatus === 'failed') {
    return 'Le paiement du plan de salle n’est pas confirmé. Réessayez : aucune seconde facture n’est créée tant que celle-ci est en échec.';
  }
  return 'Plan de salle retenu : la distribution attend la confirmation du paiement de 10 000 FCFA.';
}

export function seatingOptionSubtitle(option: SeatingPlanOption): string {
  if (option.choice === 'declined') return 'Non retenu pour cet événement';
  if (option.choice !== 'selected') return 'Option · 10 000 FCFA';
  if (option.paymentStatus === 'failed') return 'Paiement non confirmé';
  if (option.paymentStatus !== 'confirmed') return 'À régler · 10 000 FCFA';
  if (!option.configured) return 'Payé · à finaliser';
  return 'Actif sur les invitations';
}

export function seatingInvoiceLine(option: SeatingPlanOption): SeatingInvoiceLine | null {
  if (option.choice !== 'selected') return null;
  const paid = option.paymentStatus === 'confirmed';
  return {
    id: 'seating-plan',
    label: 'Plan de salle interactif',
    amountFcfa: SEATING_PLAN_OPTION_FCFA,
    status: paid ? 'paid' : 'due',
  };
}

export function chooseSeatingOption(
  current: SeatingPlanOption,
  choice: 'selected' | 'declined',
): SeatingPlanOption {
  if (choice === 'declined') {
    if (current.paymentStatus === 'confirmed') return current;
    return { ...defaultSeatingOption(), choice: 'declined', configured: current.configured };
  }
  if (current.paymentStatus === 'confirmed') return { ...current, choice: 'selected' };
  return {
    ...current,
    choice: 'selected',
    paymentStatus: current.paymentStatus === 'failed' ? 'failed' : 'awaiting',
  };
}

/** N’accepte la confirmation que si le statut PayTech est payé et le montant est celui de l’option. */
export function confirmSeatingFromPayment(
  current: SeatingPlanOption,
  payment: { id: string; status: string; amountFcfa: number; paidAt: string | null },
): SeatingPlanOption {
  if (current.choice !== 'selected') return current;
  const paid = payment.status === 'paid' || payment.status === 'success' || payment.status === 'confirmed';
  if (!paid || payment.amountFcfa !== SEATING_PLAN_OPTION_FCFA) {
    return { ...current, paymentStatus: 'failed', paymentTransactionId: payment.id };
  }
  return {
    ...current,
    paymentStatus: 'confirmed',
    paymentTransactionId: payment.id,
    paidAt: payment.paidAt,
  };
}
