import type { EventHealthScore } from '@/types/event-os';
import type { EventInsight } from '@/types/event-os';
import type { HealthInput } from '@/lib/event-health-engine';

export function generateEventInsights(
  input: HealthInput,
  health: EventHealthScore,
): EventInsight[] {
  const insights: EventInsight[] = [];
  const { event, inviter, vendre, scanner, finance } = input;

  if (health.score >= 75) {
    insights.push({
      id: 'working',
      type: 'success',
      title: 'Pourquoi cet événement fonctionne',
      body: `Score ${health.score}/100 — engagement et opérations alignés. ${health.recommendations[0] ?? ''}`,
    });
  } else if (health.score < 50) {
    insights.push({
      id: 'slowing',
      type: 'warning',
      title: 'Pourquoi il ralentit',
      body: health.recommendations.join(' ') || 'Participants ou scans insuffisants pour la phase actuelle.',
    });
  }

  if (inviter && inviter.sent > 0 && inviter.opened / inviter.sent < 0.3) {
    insights.push({
      id: 'open-rate',
      type: 'action',
      title: 'Ce qui manque',
      body: 'Taux d\'ouverture faible — essayez WhatsApp Story et relances ciblées.',
    });
  }

  if (vendre && vendre.ticketsSold > 0 && vendre.ticketsUsed / vendre.ticketsSold < 0.2) {
    insights.push({
      id: 'attendance',
      type: 'info',
      title: 'Ce qui doit être amélioré',
      body: 'Beaucoup de billets vendus mais peu de scans — communiquez sur l\'accès QR.',
    });
  }

  if ((finance?.availableFcfa ?? 0) > 100000) {
    insights.push({
      id: 'withdraw',
      type: 'action',
      title: 'Opportunité finance',
      body: 'Solde disponible élevé — retrait recommandé pour sécuriser les revenus.',
    });
  }

  if (scanner && scanner.denied > 3) {
    insights.push({
      id: 'scanner-denied',
      type: 'warning',
      title: 'Alerte scanner',
      body: `${scanner.denied} refus récents — vérifiez les accès et badges.`,
    });
  }

  if (event.status === 'draft') {
    insights.push({
      id: 'draft',
      type: 'action',
      title: 'Prochaine étape',
      body: 'Publiez la Mother Card pour activer distribution, wallet et scanner.',
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: 'default',
      type: 'info',
      title: 'INVORA vous accompagne',
      body: 'Suivez les recommandations du score santé pour optimiser votre événement.',
    });
  }

  return insights.slice(0, 4);
}
