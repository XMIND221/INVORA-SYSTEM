import type { EventStatus } from '@invora-types/event';
import { isVendreUiEnabled } from '@/lib/invora-v1';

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
  if (!isVendreUiEnabled()) return 'Invitation';
  return universe === 'inviter' ? 'INVITER' : 'VENDRE';
}

export function formatUniverseModeLabel(universe: 'inviter' | 'vendre'): string {
  return `Mode · ${formatUniverseLabel(universe)}`;
}

export function formatUniversePrinciple(universe: 'inviter' | 'vendre'): string {
  return universe === 'inviter'
    ? 'Je choisis qui entre.'
    : 'Le public achète son accès.';
}

export function formatUniverseObjective(universe: 'inviter' | 'vendre'): string {
  return universe === 'inviter'
    ? 'Distribuer des accès — pas de billetterie publique'
    : 'Vendre des accès au grand public';
}
