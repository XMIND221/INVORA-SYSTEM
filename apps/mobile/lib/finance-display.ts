export function formatPayoutStatus(status: string): string {
  switch (status) {
    case 'pending':
      return 'En attente';
    case 'approved':
      return 'Validé';
    case 'paid':
      return 'Payé';
    case 'rejected':
      return 'Refusé';
    case 'cancelled':
      return 'Annulé';
    default:
      return status;
  }
}

export function formatLedgerEntryType(type: string): string {
  switch (type) {
    case 'settlement_gross':
      return 'Transaction';
    case 'organizer_credit':
      return 'Crédit organisateur';
    case 'invora_revenue':
      return 'Revenu INVORA';
    case 'partner_commission':
      return 'Commission partenaire';
    case 'payout_request':
      return 'Demande de retrait';
    default:
      return type;
  }
}

export function formatUniverse(universe?: string): string {
  if (universe === 'inviter') return 'INVITER';
  if (universe === 'vendre') return 'VENDRE';
  return universe ?? '—';
}
