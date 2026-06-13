import type { OrganizerEventListItem } from '@/services/events.service';
import type {
  EventFinanceSummary,
  ExperienceHubKpis,
  InviterHubSummary,
  PartnerHubSummary,
  ScannerHubSummary,
  VendreHubSummary,
} from '@/types/experience-hub';
import type { EventHealthScore } from '@/types/event-os';

export type HealthInput = {
  event: OrganizerEventListItem;
  kpis: ExperienceHubKpis | null;
  finance: EventFinanceSummary | null | undefined;
  inviter: InviterHubSummary | null | undefined;
  vendre: VendreHubSummary | null | undefined;
  scanner: ScannerHubSummary | null | undefined;
  partners: PartnerHubSummary | null | undefined;
  teamCount: number;
};

function labelForScore(score: number): EventHealthScore['label'] {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Solide';
  if (score >= 50) return 'Stable';
  if (score >= 30) return 'Fragile';
  return 'Critique';
}

function colorForScore(score: number): string {
  if (score >= 85) return '#22C55E';
  if (score >= 70) return '#3B82F6';
  if (score >= 50) return '#F59E0B';
  if (score >= 30) return '#F97316';
  return '#EF4444';
}

export function computeEventHealthScore(input: HealthInput): EventHealthScore {
  const { event, kpis, finance, inviter, vendre, scanner, partners, teamCount } = input;
  const factors: EventHealthScore['factors'] = [];
  const recommendations: string[] = [];

  const isInviter = event.universe === 'inviter';
  const capacity = event.metrics.accessesMax || event.metrics.ticketsMax || 100;

  // Participants fill rate (25%)
  const participants = isInviter ? (inviter?.sent ?? kpis?.invitations ?? 0) : (vendre?.ticketsSold ?? kpis?.tickets ?? 0);
  const fillRate = capacity > 0 ? Math.min(100, (participants / capacity) * 100) : 0;
  const participantScore = Math.min(25, (fillRate / 100) * 25);
  factors.push({ name: 'Participants', weight: 25, value: participantScore });
  if (fillRate < 30 && event.status === 'published') {
    recommendations.push('Augmentez la distribution — moins de 30% de capacité remplie.');
  }

  // Engagement scans (20%)
  const scanRate = participants > 0 ? Math.min(100, ((scanner?.validated ?? kpis?.scans ?? 0) / participants) * 100) : 0;
  const scanScore = Math.min(20, (scanRate / 100) * 20);
  factors.push({ name: 'Scans', weight: 20, value: scanScore });
  if (event.status === 'live' && scanRate < 20) {
    recommendations.push('Activez le scanner terrain — faible taux d\'entrée.');
  }

  // Revenue (20%)
  const revenue = finance?.organizerNetFcfa ?? kpis?.revenueFcfa ?? 0;
  const revenueScore = revenue > 0 ? Math.min(20, 10 + Math.log10(revenue + 1) * 2) : event.status === 'draft' ? 10 : 0;
  factors.push({ name: 'Revenus', weight: 20, value: revenueScore });
  if (revenue === 0 && event.status !== 'draft' && !isInviter) {
    recommendations.push('Aucune vente enregistrée — vérifiez la billetterie.');
  }

  // Funnel inviter (15%)
  let funnelScore = 10;
  if (isInviter && inviter) {
    const openRate = inviter.sent > 0 ? (inviter.opened / inviter.sent) * 100 : 0;
    const claimRate = inviter.sent > 0 ? (inviter.claimed / inviter.sent) * 100 : 0;
    funnelScore = Math.min(15, ((openRate + claimRate) / 200) * 15);
    if (inviter.sent > 5 && openRate < 40) {
      recommendations.push('Taux d\'ouverture faible — testez WhatsApp ou Story.');
    }
  }
  factors.push({ name: 'Engagement', weight: 15, value: funnelScore });

  // Operations team (10%)
  const teamScore = teamCount > 0 ? Math.min(10, teamCount * 2) : 0;
  factors.push({ name: 'Équipe', weight: 10, value: teamScore });
  if (teamCount === 0 && event.status !== 'draft') {
    recommendations.push('Aucun membre d\'équipe — ajoutez staff et scanners.');
  }

  // Partners (10%)
  const partnerCount = partners?.activePartners ?? kpis?.partners ?? 0;
  const partnerScore = Math.min(10, partnerCount * 3);
  factors.push({ name: 'Partenaires', weight: 10, value: partnerScore });

  const score = Math.round(Math.min(100, factors.reduce((s, f) => s + f.value, 0)));

  if (recommendations.length === 0) {
    if (score >= 80) recommendations.push('Événement en bonne santé — maintenez le rythme.');
    else recommendations.push('Publiez les supports recommandés pour booster la visibilité.');
  }

  return {
    score,
    label: labelForScore(score),
    color: colorForScore(score),
    recommendations: recommendations.slice(0, 4),
    factors,
  };
}
