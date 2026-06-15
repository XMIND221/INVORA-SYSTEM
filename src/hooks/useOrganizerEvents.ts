import { getOrganizerEvents } from '@/services/events.service';
import { useAuthReady } from '@/hooks/useAuthReady';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function useOrganizerEvents() {
  const { canFetch, userId, isAuthenticated, authLoading } = useAuthReady();

  const query = useTimedQuery({
    queryKey: ['organizer-events', userId],
    queryFn: () => getOrganizerEvents(userId!),
    enabled: canFetch,
    staleTime: 30_000,
  });

  return {
    events: query.data ?? [],
    isLoading: isQueryBlocking(query, canFetch),
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    isAuthenticated,
    authLoading,
  };
}
