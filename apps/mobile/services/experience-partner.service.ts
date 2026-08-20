import { supabase } from '@/lib/supabase';
import type { PartnerHubSummary } from '@/types/experience-hub';
import { fetchFinanceReport } from '@/services/finance.service';

export async function fetchEventPartnerSummary(eventId: string): Promise<PartnerHubSummary> {
  const [finance, mediaKit] = await Promise.all([
    fetchFinanceReport('organizer', eventId),
    (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('list_partner_media_kit', { p_event_id: eventId }),
  ]);

  if (mediaKit.error) throw mediaKit.error;

  const partnerRows = finance.rows.filter((r) => (r.partnerCommissionFcfa ?? 0) > 0);
  const commissionsFcfa = partnerRows.reduce((s, r) => s + (r.partnerCommissionFcfa ?? 0), 0);

  const assets = Array.isArray(mediaKit.data) ? mediaKit.data.length : 0;

  const campaigns = partnerRows.slice(0, 5).map((r, i) => ({
    campaignCode: r.reference ?? `REF-${i + 1}`,
    partnerCode: null,
    commissionFcfa: r.partnerCommissionFcfa ?? 0,
    /** Pas de compteur conversions inventé — ledger = commission, pas clicks. */
    conversions: 0,
    isActive: true,
  }));

  return {
    activePartners: partnerRows.length,
    commissionsFcfa,
    mediaKitAssets: assets,
    campaigns,
  };
}
