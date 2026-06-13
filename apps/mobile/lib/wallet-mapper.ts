import { env } from '@/lib/env';
import type { InvoraAccess, InvoraAccessStatus, WalletSectionTab } from '@invora-types/access';

export type WalletUnifiedRow = {
  access_id: string;
  event_id: string;
  event_title: string;
  event_starts_at: string | null;
  event_location: string | null;
  holder_name: string;
  phone: string | null;
  email: string | null;
  access_type: string;
  qr_code: string;
  access_code: string;
  status: InvoraAccessStatus;
  claimed: boolean;
  claimed_at: string | null;
  claimed_by: string | null;
  user_id: string | null;
  created_at: string;
  universe: 'inviter' | 'vendre';
  pass_kind: string;
  public_token: string;
};

function walletTabForRow(row: WalletUnifiedRow): WalletSectionTab {
  if (row.status === 'cancelled') return 'cancelled';
  if (row.status === 'expired') return 'expired';
  if (row.status === 'used' || row.status === 'scanned') return 'used';
  if (row.event_starts_at) {
    const start = new Date(row.event_starts_at);
    const now = new Date();
    const sameDay =
      start.getFullYear() === now.getFullYear() &&
      start.getMonth() === now.getMonth() &&
      start.getDate() === now.getDate();
    if (sameDay && start <= now) return 'today';
    if (start > now) return 'upcoming';
    if (start < now) return 'used';
  }
  return 'upcoming';
}

function ticketPublicPath(token: string) {
  return `/ticket/${token}`;
}

export function mapWalletRowToAccess(row: WalletUnifiedRow): InvoraAccess {
  const origin = env.appUrl.replace(/\/$/, '');
  const tab = walletTabForRow(row);
  const secureLink =
    row.pass_kind === 'ticket'
      ? `${origin}${ticketPublicPath(row.public_token)}`
      : `${origin}/invite/${row.public_token}`;

  return {
    accessId: row.access_id,
    eventId: row.event_id,
    holderName: row.holder_name,
    phone: row.phone ?? '',
    email: row.email ?? undefined,
    accessType: row.access_type,
    accessTypeLabel: row.access_type,
    qrCode: row.qr_code,
    accessCode: row.access_code,
    status: row.status,
    claimed: row.claimed,
    claimedAt: row.claimed_at ?? undefined,
    claimedBy: row.claimed_by ?? undefined,
    userId: row.user_id ?? undefined,
    createdAt: row.created_at,
    universe: row.universe,
    passKind: row.pass_kind === 'ticket' ? 'ticket' : 'invitation',
    publicToken: row.public_token,
    eventTitle: row.event_title,
    eventDate: row.event_starts_at ?? undefined,
    eventLocation: row.event_location ?? undefined,
    walletTab: tab,
    secureLink,
  };
}
