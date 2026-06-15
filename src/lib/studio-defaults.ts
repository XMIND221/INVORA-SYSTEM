import type { EventUniverse, EventVisibility, ExperienceDraft } from '@/types/event';

/** Visibilité implicite — plus de choix dans le studio (réglages avancés post-publication). */
export function defaultVisibilityForUniverse(universe: EventUniverse): EventVisibility {
  return universe === 'inviter' ? 'private' : 'public';
}

export function applyStudioDefaults(draft: ExperienceDraft): ExperienceDraft {
  if (!draft.universe) return draft;
  return {
    ...draft,
    visibility: defaultVisibilityForUniverse(draft.universe),
  };
}
