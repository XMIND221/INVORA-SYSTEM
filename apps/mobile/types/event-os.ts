import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { SupportKind } from '@/lib/support-formats';
import type { ActivityFeedItem } from '@/types/experience-hub';

export type EventBlueprintId =
  | 'mariage_100'
  | 'mariage_500'
  | 'concert_1000'
  | 'conference_business'
  | 'networking_premium'
  | 'gala'
  | 'festival'
  | 'lancement_produit';

export type EventBlueprint = {
  id: EventBlueprintId;
  label: string;
  description: string;
  categorySlug: CreativeCategorySlug;
  capacity: number;
  variantIndex: number;
  subStyleIndex: number;
  accessCount: string;
  enabledRoleCodes: string[];
  roleQuantities: Record<string, number>;
  recommendedSupports: SupportKind[];
  scannerGates: number;
  universe: 'inviter' | 'vendre';
  ticketPriceFcfa?: string;
  ticketQuantity?: string;
};

export type EventHealthScore = {
  score: number;
  label: 'Critique' | 'Fragile' | 'Stable' | 'Solide' | 'Excellent';
  color: string;
  recommendations: string[];
  factors: { name: string; weight: number; value: number }[];
};

export type DistributionChannel = {
  id: string;
  label: string;
  icon: InvoraIconName;
  description: string;
  recommendedSupport: SupportKind;
  action: 'share' | 'copy' | 'qr' | 'email';
};

export type EventAutomationItem = {
  id: string;
  severity: 'high' | 'medium' | 'low';
  label: string;
  detail: string;
  route?: string;
};

export type EventInsight = {
  id: string;
  type: 'success' | 'warning' | 'info' | 'action';
  title: string;
  body: string;
};

export type TimelineEntry = ActivityFeedItem & {
  icon: InvoraIconName;
  relativeLabel?: string;
};

export type SmartWalletForecast = {
  estimatedRevenueFcfa: number;
  projectedCommissionFcfa: number;
  recommendedWithdrawalFcfa: number;
  trend: 'up' | 'flat' | 'down';
  trendLabel: string;
  curve: number[];
};

export type SmartPartnerInsight = {
  bestCampaign: string | null;
  bestCategory: string | null;
  bestEvent: string | null;
  projectedRevenueFcfa: number;
  recommendations: string[];
};

export type SmartScannerInsight = {
  liveTraffic: 'low' | 'normal' | 'high' | 'peak';
  topGate: string | null;
  peakHour: string | null;
  alerts: string[];
  anomalies: string[];
};
