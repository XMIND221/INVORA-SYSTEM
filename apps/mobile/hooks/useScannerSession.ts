import { useQuery } from '@tanstack/react-query';
import { fetchScannerSession } from '@/services/scanner.service';

export function useScannerSession(eventId?: string) {
  return useQuery({
    queryKey: ['scanner-session', eventId ?? 'default'],
    queryFn: () => fetchScannerSession(eventId),
    staleTime: 60_000,
  });
}
