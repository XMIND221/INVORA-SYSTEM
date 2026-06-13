export type DigitalPassType =
  | 'INVITATION'
  | 'BILLET'
  | 'VIP'
  | 'PARTENAIRE'
  | 'STAFF'
  | 'MEDIA';

export type DigitalPassStatus = 'active' | 'used' | 'expired' | 'cancelled' | 'pending';

export type DigitalPassSourceKind = 'invitation' | 'ticket';

export type DigitalPassEvent = {
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  location: string | null;
  coverUrl: string | null;
  organizerName: string;
};

export type GuestAccessSummary = {
  invitationCount: number;
  ticketCount: number;
  totalCount: number;
  shouldPromptAccount: boolean;
};

export type DigitalPass = {
  passId: string;
  eventId: string;
  reference: string;
  passType: DigitalPassType;
  signature: string;
  status: DigitalPassStatus;
  qrPayload: string;
  publicToken: string;
  sourceKind: DigitalPassSourceKind;
  holderName: string;
  accessTypeLabel: string;
  event: DigitalPassEvent;
  guestSummary?: GuestAccessSummary | null;
  cachedAt?: string;
};
