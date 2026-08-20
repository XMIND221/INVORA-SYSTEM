import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchCreditWalletSummary,
  fetchPaytechCreditAdminDashboard,
  listCreditPacks,
  listCreditPurchaseHistory,
  listCreditTransactions,
  type InvoraCreditBalance,
  type PaytechCreditAdminDashboard,
} from '@/services/credit-purchase.service';

export function useInvoraCredits() {
  const walletQuery = useQuery({
    queryKey: ['invora-credit-wallet'],
    queryFn: fetchCreditWalletSummary,
    staleTime: 15_000,
  });

  const balance: InvoraCreditBalance = walletQuery.data ?? {
    purchased: 0,
    used: 0,
    remaining: 0,
  };

  return {
    balance,
    isLoading: walletQuery.isLoading,
    refetch: () => void walletQuery.refetch(),
  };
}

export function useCreditPacks() {
  return useQuery({
    queryKey: ['invora-credit-packs'],
    queryFn: listCreditPacks,
    staleTime: 60_000,
  });
}

export function useCreditPurchaseHistory(limit = 20) {
  return useQuery({
    queryKey: ['invora-credit-purchase-history', limit],
    queryFn: () => listCreditPurchaseHistory(limit),
    staleTime: 15_000,
  });
}

export function useCreditTransactions(limit = 15) {
  return useQuery({
    queryKey: ['invora-credit-transactions', limit],
    queryFn: () => listCreditTransactions(limit),
    staleTime: 15_000,
  });
}

export function useInvalidateCredits() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['invora-credit-wallet'] });
    void queryClient.invalidateQueries({ queryKey: ['invora-credit-purchase-history'] });
    void queryClient.invalidateQueries({ queryKey: ['invora-credit-transactions'] });
    void queryClient.invalidateQueries({ queryKey: ['paytech-credit-admin-dashboard'] });
  };
}

export function usePaytechCreditAdminDashboard() {
  return useQuery({
    queryKey: ['paytech-credit-admin-dashboard'],
    queryFn: fetchPaytechCreditAdminDashboard,
    staleTime: 30_000,
    retry: false,
  });
}

export type { PaytechCreditAdminDashboard };
