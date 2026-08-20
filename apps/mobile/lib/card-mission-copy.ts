import {
  computeMotherCardListSummary,
  type MotherCardListSummary,
} from '@/lib/mother-card-list-summary';
import type { SmartHubState } from '@/lib/smart-hub-engine';
import type { OrganizerEventListItem } from '@/services/events.service';
import { formatFcfa } from '@/lib/format-fcfa';

export type MissionCardContent = {
  nextStepTitle: string;
  nextStepHint: string;
  progressLabel: string;
  progressLine: string;
  progressCurrent: number;
  progressTotal: number;
  progressPct: number;
  ctaLabel: string;
};

function progressPct(current: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((current / total) * 100));
}

export function buildMissionCardContent(
  event: OrganizerEventListItem,
  summary?: MotherCardListSummary,
): MissionCardContent {
  const s = summary ?? computeMotherCardListSummary(event);
  const isInviter = event.universe === 'inviter';
  const current = s.distributed;
  const total = s.total;
  const pct = progressPct(current, total);

  const progressLabel = isInviter ? 'Mother Cards distribuées' : 'Billets vendus';
  const unit = isInviter ? 'accès' : 'billets';
  const progressLine =
    total > 0 ? `${current} / ${total} ${unit}` : `${current} ${unit}`;

  let nextStepHint = s.nextActionLabel;
  if (total > 0 && current < total) {
    const remaining = total - current;
    nextStepHint = isInviter
      ? `Il reste ${remaining} invités à qui envoyer la Mother Card.`
      : `Il reste ${remaining} billet${remaining > 1 ? 's' : ''} à vendre.`;
  } else if (total === 0 && isInviter) {
    nextStepHint = 'Configurez vos accès pour commencer.';
  } else if (total === 0 && !isInviter) {
    nextStepHint = 'Créez vos billets et fixez vos prix.';
  } else if (current >= total && total > 0) {
    nextStepHint = isInviter
      ? 'Tous vos accès sont distribués — préparez le Jour J.'
      : 'Objectif de vente atteint — suivez les entrées le jour J.';
  }

  return {
    nextStepTitle: s.currentStepLabel || s.nextActionLabel,
    nextStepHint,
    progressLabel,
    progressLine,
    progressCurrent: current,
    progressTotal: total,
    progressPct: total > 0 ? pct : s.readinessScore,
    ctaLabel: s.nextActionLabel,
  };
}

export function buildSmartHubMission(
  smart: SmartHubState,
  event: OrganizerEventListItem,
): MissionCardContent {
  const base = buildMissionCardContent(event);
  const needsDistribution = base.progressTotal > 0 && base.progressCurrent < base.progressTotal;
  const isInviter = event.universe === 'inviter';
  const nextStepTitle =
    needsDistribution && smart.phase !== 'post_event'
      ? isInviter
        ? 'Distribution'
        : 'Publier & vendre via la Mother Card'
      : smart.currentStep.title;

  return {
    ...base,
    nextStepTitle,
    nextStepHint: hintForSmartStep(smart, event, base),
    ctaLabel: smart.primaryAction.label,
    progressPct: smart.stepProgressPct,
    progressLine:
      base.progressTotal > 0
        ? base.progressLine
        : `Étape ${smart.currentStepNumber} sur ${smart.totalSteps}`,
    progressLabel: base.progressTotal > 0 ? base.progressLabel : 'Avancement du parcours',
  };
}

function hintForSmartStep(
  smart: SmartHubState,
  event: OrganizerEventListItem,
  base: MissionCardContent,
): string {
  if (base.progressTotal > 0 && base.progressCurrent < base.progressTotal) {
    return base.nextStepHint;
  }
  if (smart.phase === 'event_day') {
    return 'Le Jour J est arrivé — contrôlez les entrées au scanner.';
  }
  if (smart.phase === 'post_event') {
    return 'Consultez le bilan et exportez vos statistiques.';
  }
  const isInviter = event.universe === 'inviter';
  if (smart.currentStep.id === 'team') {
    return 'Ajoutez votre équipe et partagez l’accès scanner.';
  }
  if (smart.currentStep.id === 'publish' || smart.currentStep.id === 'share') {
    return isInviter
      ? 'Envoyez la Mother Card, le lien sécurisé et le code secret — jamais les cartes d\'accès.'
      : 'Publiez la Mother Card avec QR Achat et lien billetterie.';
  }
  return smart.currentStep.subtitle.split('—')[0]?.trim() || smart.currentStep.subtitle;
}

export function formatUniverseFriendly(universe: 'inviter' | 'vendre'): string {
  return universe === 'inviter' ? 'Événement privé' : 'Billetterie';
}

export function formatRevenueFcfaFromEur(eur: number): string {
  if (!eur || eur <= 0) return '—';
  return formatFcfa(Math.round(eur * 655.957));
}
