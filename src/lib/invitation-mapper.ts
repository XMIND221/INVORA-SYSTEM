import { buildGuestSecureLink } from '@/features/engines/inviter.engine';
import type { InviterAccessType, InviterGuest, PublicInvitationView } from '@/types/inviter';
import type { Database } from '@/types/database.generated';

export type InvitationRow = Database['public']['Tables']['invitations']['Row'];
export type AccessTypeRow = Database['public']['Tables']['access_types']['Row'];

export type InvitationByTokenRow = {
  id: string;
  event_id: string;
  guest_first_name: string | null;
  guest_last_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  access_type_code: string;
  unique_code: string;
  token: string;
  status: InvitationRow['status'];
  qr_payload: string | null;
  claimed: boolean;
  opened_at: string | null;
  event_title: string;
  event_starts_at: string | null;
  event_location: string | null;
};

function baseUrl(): string {
  return typeof window !== 'undefined' ? window.location.origin : 'https://invora.app';
}

export function mapAccessTypeRow(row: AccessTypeRow): InviterAccessType {
  return {
    id: row.id,
    eventId: row.event_id,
    code: row.code,
    label: row.label,
    description: row.description ?? undefined,
    maxGuests: row.max_guests ?? undefined,
  };
}

export function mapInvitationRow(row: InvitationRow): InviterGuest {
  const firstName = row.guest_first_name ?? row.guest_name?.split(' ')[0] ?? '';
  const lastName =
    row.guest_last_name ?? row.guest_name?.split(' ').slice(1).join(' ') ?? '';
  const channels = (row.distribution_channels ?? []) as InviterGuest['distributionChannels'];

  return {
    id: row.id,
    eventId: row.event_id,
    firstName,
    lastName,
    phone: row.guest_phone ?? '',
    email: row.guest_email ?? undefined,
    accessTypeCode: row.access_type_code,
    status: row.status,
    token: row.token,
    uniqueCode: row.unique_code,
    qrPayload: row.qr_payload ?? row.token,
    secureLink: buildGuestSecureLink(baseUrl(), row.token),
    distributionChannels: channels,
    claimed: row.claimed,
    claimedAt: row.claimed_at ?? undefined,
    claimedBy: row.claimed_by ?? undefined,
    userId: row.user_id ?? undefined,
    openedAt: row.opened_at ?? undefined,
    distributedAt: row.distributed_at ?? undefined,
    scannedAt: row.scanned_at ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapPublicInvitationView(
  row: InvitationByTokenRow,
  accessTypeLabel: string,
): PublicInvitationView {
  const guestName = [row.guest_first_name, row.guest_last_name].filter(Boolean).join(' ').trim();
  return {
    token: row.token,
    eventTitle: row.event_title,
    eventDate: row.event_starts_at ?? undefined,
    eventLocation: row.event_location ?? undefined,
    guestName: guestName || 'Invité',
    accessTypeLabel,
    uniqueCode: row.unique_code,
    qrPayload: row.qr_payload ?? row.token,
    secureLink: buildGuestSecureLink(baseUrl(), row.token),
    status: row.status,
    claimed: row.claimed,
    accountRequired: false,
  };
}
