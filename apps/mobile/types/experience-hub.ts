export type ExperienceHubKpis = {
  participants: number;
  invitations: number;
  tickets: number;
  scans: number;
  partners: number;
  revenueFcfa: number;
};

export type InviterHubSummary = {
  totalAccess: number;
  used: number;
  remaining: number;
  usageRate: number;
  created: number;
  sent: number;
  opened: number;
  claimed: number;
};

export type VendreHubSummary = {
  ticketsSold: number;
  ticketsUsed: number;
  grossRevenueFcfa: number;
  invoraCommissionFcfa: number;
  organizerNetFcfa: number;
  ticketTypesCount: number;
  ticketingStatus: string;
};

export type ScannerHubSummary = {
  scansToday: number;
  validated: number;
  denied: number;
  lastScanAt: string | null;
  lastScanHolder: string | null;
  lastScanStatus: string | null;
};

export type PartnerHubSummary = {
  activePartners: number;
  commissionsFcfa: number;
  mediaKitAssets: number;
  campaigns: PartnerCampaignRow[];
};

export type PartnerCampaignRow = {
  campaignCode: string;
  partnerCode: string | null;
  commissionFcfa: number;
  /** Réservé aux vues partenaire — jamais simulé côté organisateur */
  clicks?: number;
  conversions: number;
  isActive: boolean;
};

export type EventFinanceSummary = {
  revenueFcfa: number;
  invoraCommissionFcfa: number;
  partnerCommissionFcfa: number;
  organizerNetFcfa: number;
  availableFcfa: number;
  pendingFcfa: number;
  withdrawnFcfa: number;
  settlementsCount: number;
};

export type ActivityFeedItem = {
  id: string;
  at: string;
  kind: 'creation' | 'publication' | 'invitation' | 'sale' | 'scan' | 'withdrawal' | 'finance';
  label: string;
  detail?: string;
};

export type HubActionKind =
  | 'complete_mother_card'
  | 'configure_access'
  | 'register_guests'
  | 'create_access'
  | 'send_access'
  | 'create_tickets'
  | 'view_sales'
  | 'open_scanner'
  | 'manage_access'
  | 'view_summary';

export type HubNextAction = {
  label: string;
  kind: HubActionKind;
};
