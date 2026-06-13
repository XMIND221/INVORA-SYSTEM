import type { OrganizerEventRecord } from '@invora-types/organizer-event';
import { detectEventHubPhase } from '@/lib/event-hub-os';

/** Phase lifecycle Mother Card — produit */
export type EventLifecyclePhase =
  | 'draft'
  | 'preparation'
  | 'distribution'
  | 'event_day'
  | 'closure'
  | 'archived';

/** @deprecated Alias — utiliser EventLifecyclePhase */
export type EventLifecycleStatus = EventLifecyclePhase;

const LIFECYCLE_LABELS: Record<EventLifecyclePhase, string> = {
  draft: 'Brouillon',
  preparation: 'Préparation',
  distribution: 'Distribution',
  event_day: 'Jour J',
  closure: 'Clôture',
  archived: 'Archivé',
};

const LIFECYCLE_ORDER: EventLifecyclePhase[] = [
  'draft',
  'preparation',
  'distribution',
  'event_day',
  'closure',
  'archived',
];

export function formatEventLifecycleStatus(status: EventLifecyclePhase): string {
  return LIFECYCLE_LABELS[status];
}

export function lifecyclePhaseIndex(phase: EventLifecyclePhase): number {
  return LIFECYCLE_ORDER.indexOf(phase) + 1;
}

export function resolveEventLifecycleStatus(
  event: OrganizerEventRecord,
  startsAt?: string | null,
): EventLifecyclePhase {
  if (event.status === 'archived') return 'archived';
  if (event.status === 'ended' || event.status === 'cancelled') return 'closure';
  if (event.status === 'draft') return 'draft';

  const hubPhase = detectEventHubPhase(event, startsAt);
  if (hubPhase === 'event_day') return 'event_day';
  if (hubPhase === 'post_event') return 'closure';

  const isInviter = event.universe === 'inviter';
  const distributing = isInviter
    ? event.analytics.invitationsSent > 0
    : event.analytics.ticketsSold > 0;

  if (distributing) return 'distribution';
  if (['published', 'scheduled', 'live'].includes(event.status)) return 'preparation';

  return 'draft';
}

export function lifecycleStatusColor(status: EventLifecyclePhase): string {
  const map: Record<EventLifecyclePhase, string> = {
    draft: '#94A3B8',
    preparation: '#3B82F6',
    distribution: '#D4AF37',
    event_day: '#22C55E',
    closure: '#64748B',
    archived: '#475569',
  };
  return map[status];
}
