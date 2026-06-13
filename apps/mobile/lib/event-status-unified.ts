import type { EventLifecyclePhase } from '@/lib/event-status-engine';
import type { MotherCardListSummary } from '@/lib/mother-card-list-summary';

/** Affichage statut unique — une seule vérité par Mother Card */
export type UnifiedEventStatus = {
  phase: EventLifecyclePhase;
  badgeLabel: string;
  headline: string;
  subline?: string;
  showReadinessBar: boolean;
  readinessScore: number;
  showProgressBar: boolean;
  progressPct: number;
};

export function resolveUnifiedEventStatus(summary: MotherCardListSummary): UnifiedEventStatus {
  const {
    lifecyclePhase,
    lifecycleLabel,
    readinessScore,
    currentStepIndex,
    totalSteps,
    currentStepLabel,
    statsPrimary,
    statsSecondary,
    distributed,
    total,
    nextActionLabel,
  } = summary;

  const progressPct = total > 0 ? Math.min(100, Math.round((distributed / total) * 100)) : 0;
  const base = {
    phase: lifecyclePhase,
    badgeLabel: lifecycleLabel,
    showReadinessBar: false,
    readinessScore,
    showProgressBar: false,
    progressPct,
  };

  switch (lifecyclePhase) {
    case 'draft':
      return {
        ...base,
        headline: 'Publier pour démarrer',
        subline: nextActionLabel,
      };
    case 'preparation':
      return {
        ...base,
        headline: `Étape ${currentStepIndex}/${totalSteps} · ${currentStepLabel}`,
        subline: `${statsPrimary} · ${statsSecondary}`,
        showReadinessBar: true,
      };
    case 'distribution':
      return {
        ...base,
        headline: `${statsPrimary} · ${statsSecondary}`,
        subline: nextActionLabel,
        showProgressBar: total > 0,
      };
    case 'event_day':
      return {
        ...base,
        headline: `${statsPrimary} · ${statsSecondary}`,
        subline: nextActionLabel,
      };
    case 'closure':
      return {
        ...base,
        headline: 'Clôture · consulter le bilan',
        subline: statsPrimary,
      };
    case 'archived':
      return {
        ...base,
        headline: 'Archivée',
      };
    default:
      return {
        ...base,
        headline: lifecycleLabel,
      };
  }
}
