export type HubTableRow = {
  id: string;
  label: string;
  value: string;
  meta?: string;
};

export type InvitationRoleBreakdown = {
  code: string;
  label: string;
  total: number;
  sent: number;
  used: number;
  pending: number;
};

export type HubInvitationsData = {
  total: number;
  sent: number;
  used: number;
  pending: number;
  expired: number;
  opened: number;
  claimed: number;
  byRole: InvitationRoleBreakdown[];
};

export type HubTicketTypeRow = {
  id: string;
  code: string;
  name: string;
  priceFcfa: number;
  stock: number | null;
  sold: number;
  remaining: number | null;
  isActive: boolean;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  benefitsCount: number;
};

export type HubBilletsData = {
  types: HubTicketTypeRow[];
  ticketsSold: number;
  ticketsUsed: number;
  totalCapacity: number;
  totalSold: number;
  qrGenerated: number;
  grossRevenueFcfa: number;
  invoraCommissionFcfa: number;
  organizerNetFcfa: number;
  ticketingStatus: string;
};

export type HubParticipantRow = {
  code: string;
  label: string;
  group: 'guest' | 'team';
  configured: number;
  issued: number;
  distributed: number;
  active: number;
  scanned: number;
};

export type HubParticipantsData = {
  totalConfigured: number;
  totalIssued: number;
  totalDistributed: number;
  totalScanned: number;
  rows: HubParticipantRow[];
};

export type HubBadgeRow = {
  id: string;
  reference: string;
  holderName: string;
  missionLabel: string;
  zoneLabel: string | null;
  isActive: boolean;
  qrPayload: string;
};

export type HubBadgesData = {
  generated: number;
  active: number;
  byRole: HubTableRow[];
  badges: HubBadgeRow[];
  creativeBadgeAssets: number;
};

export type HubDigitalPassesData = {
  generated: number;
  active: number;
  used: number;
  expired: number;
  cancelled: number;
  walletLinked: number;
  byType: HubTableRow[];
};

export type HubEventSettings = {
  id: string;
  title: string;
  status: string;
  universe: string;
  visibility: 'private' | 'public' | 'unlisted';
  dateLabel: string;
  startsAt: string | null;
  description: string | null;
  location: string;
  locationAddress: string | null;
  coverUrl: string | null;
  creativeCategory: string | null;
  selectedVariant: string | null;
  creativeStatus: string | null;
  capacity: number | null;
  motherCardReady: boolean;
};
