import { useQuery } from '@tanstack/react-query';
import { searchAccessForScan } from '@/services/scanner.service';

export function useScannerSearch(eventId: string | undefined, query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ['scanner-search', eventId, trimmed],
    queryFn: () => searchAccessForScan(eventId!, trimmed),
    enabled: !!eventId && trimmed.length >= 2,
    staleTime: 10_000,
  });
}
