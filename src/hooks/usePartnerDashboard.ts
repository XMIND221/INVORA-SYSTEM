import { useQueryClient } from '@tanstack/react-query';
import { partnerService } from '@/services/partner.service';
import { useAuthReady } from '@/hooks/useAuthReady';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function usePartnerDashboard() {
  const { canFetch, userId } = useAuthReady();

  const query = useTimedQuery({
    queryKey: ['partner-dashboard', userId],
    queryFn: async () => {
      await partnerService.ensureProfile(userId!);
      return partnerService.fetchDashboard(userId!);
    },
    enabled: canFetch,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, canFetch),
  };
}

export function usePartnerWithdrawals(partnerId: string | undefined) {
  const query = useTimedQuery({
    queryKey: ['partner-withdrawals', partnerId],
    queryFn: () => partnerService.listWithdrawals(partnerId!),
    enabled: !!partnerId,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, !!partnerId),
  };
}

export function useInvalidatePartner() {
  const qc = useQueryClient();
  return () => void qc.invalidateQueries({ queryKey: ['partner-dashboard'] });
}
