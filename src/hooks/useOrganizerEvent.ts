import { useParams } from 'react-router-dom';
import { getOrganizerEventView } from '@/services/events.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';
import type { OrganizerEventRecord } from '@/types/organizer-event';

export function useOrganizerEventParam() {
  const { eventId } = useParams<{ eventId: string }>();
  const enabled = !!eventId;

  const query = useTimedQuery({
    queryKey: ['organizer-event', eventId],
    queryFn: () => getOrganizerEventView(eventId!),
    enabled,
    retry: (count, err) => {
      if (err instanceof Error && err.message === 'forbidden') return false;
      return count < 1;
    },
    staleTime: 30_000,
  });

  return {
    eventId,
    event: query.data as OrganizerEventRecord | undefined,
    isLoading: isQueryBlocking(query, enabled),
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export type { OrganizerEventRecord };
