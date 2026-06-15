import { useQueryClient } from '@tanstack/react-query';
import { scannerService } from '@/services/scanner.service';
import { useScannerStore } from '@/store/scanner.store';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function useScannerSession(eventId?: string) {
  const query = useTimedQuery({
    queryKey: ['scanner-session', eventId],
    queryFn: async () => {
      const session = await scannerService.fetchSession(eventId);
      if (session) scannerService.setSession(session);
      return session;
    },
    staleTime: 60_000,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, true),
  };
}

export function useScannerLive(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: ['scanner-live', eventId],
    queryFn: () => scannerService.fetchLiveStats(eventId!),
    enabled,
    refetchInterval: 5000,
  });

  return { ...query, isBlocking: isQueryBlocking(query, enabled) };
}

export function useScannerHistory(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: ['scanner-history', eventId],
    queryFn: () => scannerService.fetchHistory(eventId!),
    enabled,
    refetchInterval: 8000,
  });

  return {
    ...query,
    data: query.data ?? [],
    isBlocking: isQueryBlocking(query, enabled),
  };
}

export function useScannerAnalytics(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: ['scanner-analytics', eventId],
    queryFn: () => scannerService.fetchFieldAnalytics(eventId!),
    enabled,
  });

  return { ...query, isBlocking: isQueryBlocking(query, enabled) };
}

export function useInvalidateScanner() {
  const qc = useQueryClient();
  return (eventId?: string) => {
    void qc.invalidateQueries({ queryKey: ['scanner-live', eventId] });
    void qc.invalidateQueries({ queryKey: ['scanner-history', eventId] });
    void qc.invalidateQueries({ queryKey: ['scanner-analytics', eventId] });
  };
}

export function useScannerSessionOrStore(): { session: ReturnType<typeof useScannerStore.getState>['session'] } {
  const session = useScannerStore((s) => s.session);
  return { session };
}
