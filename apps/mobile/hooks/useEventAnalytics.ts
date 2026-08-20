import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import {
  formatEventAnalyticsError,
  type AnalyticsPeriod,
  type EventAnalytics,
} from '@/lib/event-analytics';
import { getEventAnalytics } from '@/services/event-analytics.service';

export const eventAnalyticsQueryKey = (eventId: string, period: AnalyticsPeriod, userId: string) =>
  ['event-analytics', userId, eventId, period] as const;

/**
 * Analytics d’un événement — 1 RPC, cache par période.
 * La propriété est vérifiée côté serveur (auth.uid).
 */
export function useEventAnalytics(eventId: string | undefined, period: AnalyticsPeriod) {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const id = eventId?.trim() ?? '';
  const enabled = Boolean(userId && id);

  const query = useQuery({
    queryKey: eventAnalyticsQueryKey(id, period, userId),
    queryFn: () => getEventAnalytics(id, period),
    enabled,
    staleTime: 30_000,
    retry: 1,
  });

  const data: EventAnalytics | null = query.data ?? null;

  return {
    eventId: id,
    period,
    authenticated: Boolean(userId),
    data,
    loading: enabled && query.isLoading && !query.data && !query.isError,
    error: query.error,
    errorMessage: query.error ? formatEventAnalyticsError(query.error) : null,
    notFound: query.isSuccess && data == null,
    refresh: async () => {
      await query.refetch();
    },
  };
}
