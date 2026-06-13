import type { EventStatus } from '@invora-types/event';

const LABELS: Record<EventStatus, string> = {
  draft: 'Brouillon',
  scheduled: 'Planifié',
  published: 'Publié',
  live: 'En cours',
  ended: 'Terminé',
  archived: 'Archivé',
};

export function formatEventStatus(status: EventStatus): string {
  return LABELS[status] ?? status;
}

export function formatUniverseLabel(universe: 'inviter' | 'vendre'): string {
  return universe === 'inviter' ? 'INVITER' : 'VENDRE';
}

export function formatUniverseModeLabel(universe: 'inviter' | 'vendre'): string {
  return `Mode · ${formatUniverseLabel(universe)}`;
}

export function formatUniversePrinciple(universe: 'inviter' | 'vendre'): string {
  return universe === 'inviter'
    ? 'Distribuer des invitations — pas vendre'
    : 'Le public achète via le lien public';
}
