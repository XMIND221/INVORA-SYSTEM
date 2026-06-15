import { vendreService } from '@/services/vendre.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function useVendreAnalytics(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: ['vendre-analytics', eventId],
    queryFn: () => vendreService.analytics(eventId!),
    enabled,
  });

  return { ...query, isBlocking: isQueryBlocking(query, enabled) };
}
