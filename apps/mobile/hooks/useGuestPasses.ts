import { useQuery } from '@tanstack/react-query';
import { listGuestPasses } from '@/services/guest-pass-cache.service';

export function useGuestPasses() {
  return useQuery({
    queryKey: ['guest-passes'],
    queryFn: listGuestPasses,
    staleTime: 5_000,
  });
}
