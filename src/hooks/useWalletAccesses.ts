import { useQueryClient } from '@tanstack/react-query';
import { accessService } from '@/services/access.service';
import { useAuthReady } from '@/hooks/useAuthReady';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function useWalletAccesses() {
  const { canFetch, userId } = useAuthReady();

  const query = useTimedQuery({
    queryKey: ['wallet-accesses', userId],
    queryFn: () => accessService.listAccesses(userId!),
    enabled: canFetch,
  });

  return {
    ...query,
    data: query.data ?? [],
    isBlocking: isQueryBlocking(query, canFetch),
  };
}

export function useWalletAnalytics() {
  const { canFetch, userId } = useAuthReady();

  const query = useTimedQuery({
    queryKey: ['wallet-analytics', userId],
    queryFn: () => accessService.analytics(userId!),
    enabled: canFetch,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, canFetch),
  };
}

export function useInvalidateWallet() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ['wallet-accesses'] });
    void qc.invalidateQueries({ queryKey: ['wallet-analytics'] });
    void qc.invalidateQueries({ queryKey: ['public-ticket'] });
    void qc.invalidateQueries({ queryKey: ['public-invitation'] });
    void qc.invalidateQueries({ queryKey: ['inviter-guests'] });
  };
}
