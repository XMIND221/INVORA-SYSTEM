import { getOrganizerEventView } from '@/services/events.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

/** Métadonnées expérience pour pages publiques (billetterie, etc.) */
export function usePublicEventMeta(eventKey: string | undefined) {
  const enabled = !!eventKey;
  const query = useTimedQuery({
    queryKey: ['public-event', eventKey],
    queryFn: () => getOrganizerEventView(eventKey!),
    enabled,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, enabled),
  };
}
