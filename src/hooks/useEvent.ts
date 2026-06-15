import { eventsService } from '@/services';
import { useEventStore } from '@/store/event.store';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function useEvent(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: ['event', eventId],
    queryFn: () => eventsService.getEventById(eventId!),
    enabled,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, enabled),
  };
}

export function useEventDraft() {
  const draft = useEventStore((s) => s.draft);
  const patchDraft = useEventStore((s) => s.patchDraft);
  const clearDraft = useEventStore((s) => s.clearDraft);
  const activeEvent = useEventStore((s) => s.activeEvent);
  const setActiveEvent = useEventStore((s) => s.setActiveEvent);

  return { draft, patchDraft, clearDraft, activeEvent, setActiveEvent };
}
