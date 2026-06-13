export type DistributionCardKind = 'guest' | 'team';

export type DistributionCardStatus =
  | 'pending'
  | 'sent'
  | 'opened'
  | 'claimed'
  | 'scanned'
  | 'active';

export type DistributionCard = {
  id: string;
  kind: DistributionCardKind;
  displayName: string;
  phone: string | null;
  email: string | null;
  accessLabel: string;
  accessCode: string;
  shareLink: string;
  status: DistributionCardStatus;
  statusLabel: string;
  pending: boolean;
};

export type DistributionQueueSummary = {
  total: number;
  pending: number;
  sent: number;
  guests: number;
  team: number;
  cards: DistributionCard[];
};

export type DistributionChannel = 'whatsapp' | 'email';
