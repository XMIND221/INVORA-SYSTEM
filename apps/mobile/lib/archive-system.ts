import type { EventStatus } from '@invora-types/event';
import type { OrganizerEventListItem } from '@/services/events.service';

export type ArchiveLifecycle = 'draft' | 'published' | 'ended' | 'archived';

export const ARCHIVE_LIFECYCLE_LABEL: Record<ArchiveLifecycle, string> = {
  draft: 'Brouillon',
  published: 'Publié',
  ended: 'Terminé',
  archived: 'Archivé',
};

export function resolveArchiveLifecycle(status: EventStatus): ArchiveLifecycle {
  if (status === 'draft' || status === 'scheduled') return 'draft';
  if (status === 'archived') return 'archived';
  if (status === 'ended' || status === 'cancelled') return 'ended';
  return 'published';
}

export function isEventReadOnly(event: Pick<OrganizerEventListItem, 'status'>): boolean {
  return event.status === 'archived' || event.status === 'ended' || event.status === 'cancelled';
}

export function shouldHideFromMainList(event: Pick<OrganizerEventListItem, 'status'>): boolean {
  return event.status === 'archived';
}

export function archiveLifecycleHint(lifecycle: ArchiveLifecycle): string {
  switch (lifecycle) {
    case 'draft':
      return 'Brouillon — non visible publiquement.';
    case 'published':
      return 'Publié — actif et visible selon votre configuration.';
    case 'ended':
      return 'Terminé — consultation et statistiques uniquement.';
    case 'archived':
      return 'Archivé — retiré des listes principales.';
  }
}
