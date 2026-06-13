import { supabase } from '@/lib/supabase';

export type PartnerCampaign = {
  id: string;
  eventId: string;
  eventTitle: string;
  dateLabel: string | null;
  universe: string;
  campaignCode: string;
  sharePath: string;
  isActive: boolean;
  clicks: number;
  opens: number;
  conversions: number;
};

export type PartnerDashboard = {
  partnerId: string | null;
  partnerCode: string | null;
  displayId: string | null;
  availableFcfa: number;
  pendingFcfa: number;
  withdrawnFcfa: number;
  totalCommissionsFcfa: number;
  campaignsCount: number;
  conversions: number;
  clicks: number;
  campaigns: PartnerCampaign[];
};

function readString(obj: Record<string, unknown>, ...keys: string[]): string | null {
  for (const key of keys) {
    const v = obj[key];
    if (v != null && String(v).length > 0) return String(v);
  }
  return null;
}

function readNumber(obj: Record<string, unknown>, ...keys: string[]): number {
  for (const key of keys) {
    const v = obj[key];
    if (v != null && !Number.isNaN(Number(v))) return Number(v);
  }
  return 0;
}

export async function fetchPartnerDashboard(userId: string): Promise<PartnerDashboard | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_partner_dashboard', { p_user_id: userId });

  if (error) throw error;
  if (!data || typeof data !== 'object') return null;

  const row = data as Record<string, unknown>;
  const profile = (row.profile ?? null) as Record<string, unknown> | null;
  if (!profile) return null;

  const wallet = (row.wallet ?? {}) as Record<string, unknown>;
  const analytics = (row.analytics ?? {}) as Record<string, unknown>;
  const campaignsRaw = row.campaigns;

  const campaigns: PartnerCampaign[] = Array.isArray(campaignsRaw)
    ? (campaignsRaw as Record<string, unknown>[]).map((c) => ({
        id: readString(c, 'id') ?? '',
        eventId: readString(c, 'eventId', 'event_id') ?? '',
        eventTitle: readString(c, 'eventTitle', 'event_title') ?? 'Événement',
        dateLabel: readString(c, 'dateLabel', 'date_label'),
        universe: readString(c, 'universe') ?? 'inviter',
        campaignCode: readString(c, 'campaignCode', 'campaign_code') ?? '',
        sharePath: readString(c, 'sharePath', 'share_path') ?? '',
        isActive: Boolean(c.isActive ?? c.is_active ?? true),
        clicks: readNumber(c, 'clicks'),
        opens: readNumber(c, 'opens'),
        conversions: readNumber(c, 'conversions'),
      }))
    : [];

  return {
    partnerId: readString(profile, 'id'),
    partnerCode: readString(profile, 'partnerCode', 'partner_code'),
    displayId: readString(profile, 'displayId', 'display_id'),
    availableFcfa: readNumber(wallet, 'availableFcfa', 'available_fcfa'),
    pendingFcfa: readNumber(wallet, 'pendingFcfa', 'pending_fcfa'),
    withdrawnFcfa: readNumber(wallet, 'withdrawnFcfa', 'withdrawn_fcfa'),
    totalCommissionsFcfa: readNumber(
      analytics,
      'commissionFcfa',
      'commission_fcfa',
      'totalCommissionsFcfa',
      'total_commissions_fcfa',
    ),
    campaignsCount: readNumber(analytics, 'campaigns') || campaigns.length,
    conversions: readNumber(analytics, 'conversions'),
    clicks: readNumber(analytics, 'clicks'),
    campaigns,
  };
}

export async function recordPartnerShareClick(
  partnerCode: string,
  eventId: string,
): Promise<void> {
  await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('record_partner_click', {
    p_partner_code: partnerCode,
    p_event_key: eventId,
    p_source: 'mobile_share',
    p_utm: { channel: 'partner_app' },
  });
}
