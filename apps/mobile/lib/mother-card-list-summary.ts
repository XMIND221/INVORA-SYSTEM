import { computeEventReadiness } from '@/lib/event-readiness';
import { resolveEventAction } from '@/lib/event-hub-action';
import {
  formatEventLifecycleStatus,
  resolveEventLifecycleStatus,
  type EventLifecyclePhase,
} from '@/lib/event-status-engine';
import type { OrganizerEventListItem } from '@/services/events.service';

export type MotherCardListSummary = {
  readinessScore: number;
  readinessLabel: string;
  nextActionLabel: string;
  lifecyclePhase: EventLifecyclePhase;
  lifecycleLabel: string;
  /** @deprecated utiliser lifecyclePhase */
  lifecycleStatus: EventLifecyclePhase;
  currentStepIndex: number;
  totalSteps: number;
  currentStepLabel: string;
  statsPrimary: string;
  statsSecondary: string;
  progressLine: string;
  distributed: number;
  total: number;
};

export function computeMotherCardListSummary(event: OrganizerEventListItem): MotherCardListSummary {
  const readiness = computeEventReadiness({ event });
  const nextAction = resolveEventAction(event);
  const lifecyclePhase = resolveEventLifecycleStatus(event, event.startsAt);
  const isInviter = event.universe === 'inviter';

  const distributed = isInviter
    ? event.analytics.invitationsSent
    : event.analytics.ticketsSold;
  const total = isInviter ? event.metrics.accessesMax : event.metrics.ticketsMax;
  const unit = isInviter ? 'invités' : 'billets';

  const totalSteps = readiness.checklist.length;
  const doneCount = readiness.checklist.filter((c) => c.done).length;
  const nextItem = readiness.nextItem;
  const currentStepIndex = nextItem
    ? readiness.checklist.findIndex((c) => c.id === nextItem.id) + 1
    : totalSteps;
  const currentStepLabel = nextItem?.label ?? 'Cycle terminé';

  const statsPrimary =
    total > 0 ? `${total} ${unit}` : isInviter ? `${event.metrics.accesses} accès` : `${event.metrics.tickets} billets`;
  const statsSecondary = `${distributed} distribués`;
  const progressLine = `${statsPrimary} · ${statsSecondary}`;

  return {
    readinessScore: readiness.score,
    readinessLabel: readiness.label,
    nextActionLabel: nextAction.label,
    lifecyclePhase,
    lifecycleLabel: formatEventLifecycleStatus(lifecyclePhase),
    lifecycleStatus: lifecyclePhase,
    currentStepIndex,
    totalSteps,
    currentStepLabel,
    statsPrimary,
    statsSecondary,
    progressLine,
    distributed,
    total,
  };
}

export function pickActiveMotherCard(events: OrganizerEventListItem[]): OrganizerEventListItem | null {
  if (events.length === 0) return null;
  const active = events.find((e) => ['published', 'live', 'scheduled'].includes(e.status));
  return active ?? events[0];
}
