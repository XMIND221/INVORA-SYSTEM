import type { DigitalPassStatus } from '@/types/digital-pass';

const STATUS_LABELS: Record<DigitalPassStatus, string> = {
  active: 'Actif',
  used: 'Utilisé',
  expired: 'Expiré',
  cancelled: 'Annulé',
  pending: 'Paiement en attente',
};

export function formatPassStatus(status: string): string {
  return STATUS_LABELS[status as DigitalPassStatus] ?? status;
}

export function passLookupHref(pass: { reference: string; sourceKind: string }): string {
  const code = encodeURIComponent(pass.reference);
  if (pass.sourceKind === 'ticket') return `/public/ticket?code=${code}`;
  if (pass.sourceKind === 'invitation') return `/public/access?code=${code}`;
  return `/public/pass?code=${code}`;
}
