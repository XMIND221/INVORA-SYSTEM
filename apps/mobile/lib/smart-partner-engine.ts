import type { PartnerDashboard } from '@/services/partner.service';
import type { SmartPartnerInsight } from '@/types/event-os';

type ReportRow = {
  universe?: string;
  organizerNetFcfa?: number;
  reference?: string;
};

export function buildPartnerInsights(
  dashboard: PartnerDashboard | null | undefined,
  reportRows: ReportRow[] = [],
): SmartPartnerInsight {
  const recommendations: string[] = [];

  let bestCampaign: string | null = null;
  let bestRevenue = 0;
  const categoryTotals = new Map<string, number>();

  for (const row of reportRows) {
    const net = row.organizerNetFcfa ?? 0;
    const ref = row.reference ?? 'campaign';
    if (net > bestRevenue) {
      bestRevenue = net;
      bestCampaign = ref;
    }
    const cat = row.universe ?? 'inviter';
    categoryTotals.set(cat, (categoryTotals.get(cat) ?? 0) + net);
  }

  let bestCategory: string | null = null;
  let catMax = 0;
  for (const [cat, total] of categoryTotals) {
    if (total > catMax) {
      catMax = total;
      bestCategory = cat === 'vendre' ? 'VENDRE (billets)' : 'INVITER (invitations)';
    }
  }

  /** Solde disponible + en attente — pas de projection inventée. */
  const projectedRevenueFcfa = Math.round(
    (dashboard?.availableFcfa ?? 0) + (dashboard?.pendingFcfa ?? 0),
  );

  if (!bestCampaign) recommendations.push('Créez votre première campagne partenaire.');
  if (bestCategory === 'INVITER (invitations)') {
    recommendations.push('INVITER performe — ciblez mariages et galas.');
  } else if (bestCategory === 'VENDRE (billets)') {
    recommendations.push('VENDRE performe — ciblez concerts et festivals.');
  }
  if ((dashboard?.availableFcfa ?? 0) > 50000) {
    recommendations.push('Solde disponible élevé.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Partagez vos liens sur Instagram et WhatsApp.');
  }

  return {
    bestCampaign,
    bestCategory,
    bestEvent: bestCampaign,
    projectedRevenueFcfa,
    recommendations: recommendations.slice(0, 3),
  };
}
