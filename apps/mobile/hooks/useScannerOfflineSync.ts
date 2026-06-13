import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { pendingOfflineCount, listPendingOfflineScans } from '@/services/scanner-offline-queue.service';
import { getLastScannerSyncAt } from '@/services/scanner-prefs.service';
import { syncScannerOfflineBatch } from '@/services/scanner.service';

export function useScannerOfflineSync(eventId?: string) {
  const queryClient = useQueryClient();

  const pendingQuery = useQuery({
    queryKey: ['scanner-offline-pending'],
    queryFn: () => pendingOfflineCount(),
    refetchInterval: 10_000,
  });

  const syncQuery = useQuery({
    queryKey: ['scanner-last-sync'],
    queryFn: () => getLastScannerSyncAt(),
    staleTime: 30_000,
  });

  async function runSync() {
    const result = await syncScannerOfflineBatch();
    if (result.synced > 0 && eventId) {
      void queryClient.invalidateQueries({ queryKey: ['scanner-live-stats', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['scanner-history', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['scanner-offline-pending'] });
      void queryClient.invalidateQueries({ queryKey: ['scanner-last-sync'] });
    }
    return result;
  }

  useEffect(() => {
    void runSync();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void runSync();
    });
    return () => sub.remove();
  }, [eventId]);

  return {
    pendingCount: pendingQuery.data ?? 0,
    lastSyncAt: syncQuery.data,
    sync: runSync,
    pendingItems: listPendingOfflineScans,
  };
}
