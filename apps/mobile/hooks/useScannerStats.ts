import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  fetchScannerFieldAnalytics,
  fetchScannerHistory,
  fetchScannerLiveStats,
} from '@/services/scanner.service';
import { supabase } from '@/lib/supabase';

export function useScannerLiveStats(eventId?: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['scanner-live-stats', eventId],
    queryFn: () => fetchScannerLiveStats(eventId!),
    enabled: !!eventId,
    refetchInterval: 12_000,
    staleTime: 8_000,
  });

  useEffect(() => {
    if (!eventId) return;

    const channel = supabase
      .channel(`scanner-scans-${eventId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'scans',
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ['scanner-live-stats', eventId] });
          void queryClient.invalidateQueries({ queryKey: ['scanner-history', eventId] });
          void queryClient.invalidateQueries({ queryKey: ['scanner-field-analytics', eventId] });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [eventId, queryClient]);

  return query;
}

export function useScannerHistory(eventId?: string, limit = 20) {
  return useQuery({
    queryKey: ['scanner-history', eventId, limit],
    queryFn: () => fetchScannerHistory(eventId!, limit),
    enabled: !!eventId,
    staleTime: 15_000,
  });
}

export function useScannerFieldAnalytics(eventId?: string, enabled = true) {
  return useQuery({
    queryKey: ['scanner-field-analytics', eventId],
    queryFn: () => fetchScannerFieldAnalytics(eventId!),
    enabled: !!eventId && enabled,
    staleTime: 30_000,
    refetchInterval: 20_000,
  });
}
