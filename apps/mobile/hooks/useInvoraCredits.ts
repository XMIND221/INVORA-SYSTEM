import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { computeCreditBalance, type InvoraCreditBalance } from '@/lib/invora-credits';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import {
  fetchCreditWalletSummary,
  fetchPaytechCreditAdminDashboard,
  listCreditPacks,
  listCreditPurchaseHistory,
  listCreditTransactions,
  type CreditPack,
  type CreditPurchaseRecord,
  type CreditLedgerEntry,
  type PaytechCreditAdminDashboard,
} from '@/services/credit-purchase.service';

function sumDistributedAccesses(
  events: { universe: string; analytics: { invitationsSent: number } }[] | undefined,
): number {
  if (!events?.length) return 0;
  return events
    .filter((e) => e.universe === 'inviter')
    .reduce((sum, e) => sum + (e.analytics.invitationsSent ?? 0), 0);
}

export function useInvoraCredits(): {
  balance: InvoraCreditBalance;
  isLoading: boolean;
  /** Rafraîchit le wallet et renvoie le solde à jour (pour gates publish / distribution). */
  refetch: () => Promise<InvoraCreditBalance>;
  isBackendEnabled: boolean;
} {
  const { data: events, isLoading: eventsLoading, refetch: refetchEvents } = useOrganizerEvents();

  const walletQuery = useQuery({
    queryKey: ['invora-credit-wallet'],
    queryFn: fetchCreditWalletSummary,
    staleTime: 15_000,
    retry: 1,
  });

  const used = useMemo(() => sumDistributedAccesses(events), [events]);
  const backendBalance = walletQuery.data;

  const balance = useMemo(() => {
    if (backendBalance) return backendBalance;
    return computeCreditBalance(0, used);
  }, [backendBalance, used]);

  return {
    balance,
    isLoading: eventsLoading || walletQuery.isLoading,
    refetch: async () => {
      const [walletResult] = await Promise.all([walletQuery.refetch(), refetchEvents()]);
      if (walletResult.data) return walletResult.data;
      return computeCreditBalance(0, used);
    },
    isBackendEnabled: backendBalance != null,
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

export function useCreditTransactions(limit = 10) {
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

export type { CreditPack, CreditPurchaseRecord, CreditLedgerEntry, PaytechCreditAdminDashboard };
