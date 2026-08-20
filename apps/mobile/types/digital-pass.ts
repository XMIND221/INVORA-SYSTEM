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
  /** Description brute (tags metadata création). */
  description?: string | null;
  categorySlug?: string | null;
  /** Label sous-catégorie (Mother Card pack). */
  categoryLabel?: string | null;
  subtitle?: string | null;
  dressCode?: string | null;
  guestNotes?: string | null;
  celebrantName1?: string | null;
  celebrantName2?: string | null;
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
