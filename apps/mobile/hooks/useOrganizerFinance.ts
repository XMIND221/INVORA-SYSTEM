import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createOrganizerPayoutRequest,
  fetchFinanceReport,
  fetchFinancialLedger,
  fetchOrganizerFinanceDashboard,
  fetchOrganizerPayoutRequests,
} from '@/services/finance.service';

export function useOrganizerFinanceDashboard(organizerId?: string) {
  return useQuery({
    queryKey: ['organizer-finance-dashboard', organizerId],
    queryFn: () => fetchOrganizerFinanceDashboard(organizerId),
    enabled: !!organizerId,
    staleTime: 60_000,
  });
}

export function useOrganizerFinanceReport(eventId?: string) {
  return useQuery({
    queryKey: ['organizer-finance-report', eventId],
    queryFn: () => fetchFinanceReport('organizer', eventId),
    staleTime: 60_000,
  });
}

export function useOrganizerPayouts() {
  return useQuery({
    queryKey: ['organizer-payouts'],
    queryFn: () => fetchOrganizerPayoutRequests(),
    staleTime: 30_000,
  });
}

export function useFinancialLedger(scope: 'organizer' | 'partner' = 'organizer') {
  return useQuery({
    queryKey: ['financial-ledger', scope],
    queryFn: () => fetchFinancialLedger(scope),
    staleTime: 60_000,
  });
}

export function useCreateOrganizerPayout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amountFcfa: number) => createOrganizerPayoutRequest(amountFcfa),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['organizer-payouts'] });
      void queryClient.invalidateQueries({ queryKey: ['organizer-finance-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['financial-ledger'] });
    },
  });
}
