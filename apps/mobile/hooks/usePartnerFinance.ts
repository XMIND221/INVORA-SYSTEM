import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchFinanceReport } from '@/services/finance.service';
import {
  createPartnerWithdrawalRequest,
  fetchPartnerWithdrawals,
} from '@/services/finance-withdrawal.service';
import { fetchPartnerDashboard } from '@/services/partner.service';

export function usePartnerFinanceDashboard(userId?: string) {
  return useQuery({
    queryKey: ['partner-dashboard', userId],
    queryFn: () => fetchPartnerDashboard(userId!),
    enabled: !!userId,
    staleTime: 60_000,
  });
}

export function usePartnerFinanceReport() {
  return useQuery({
    queryKey: ['partner-finance-report'],
    queryFn: () => fetchFinanceReport('partner'),
    staleTime: 60_000,
  });
}

export function usePartnerWithdrawals(partnerId?: string) {
  return useQuery({
    queryKey: ['partner-withdrawals', partnerId],
    queryFn: () => fetchPartnerWithdrawals(partnerId!),
    enabled: !!partnerId,
    staleTime: 30_000,
  });
}

export function useCreatePartnerWithdrawal(partnerId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amountFcfa: number) => createPartnerWithdrawalRequest(partnerId!, amountFcfa),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['partner-withdrawals'] });
      void queryClient.invalidateQueries({ queryKey: ['partner-dashboard'] });
    },
  });
}
