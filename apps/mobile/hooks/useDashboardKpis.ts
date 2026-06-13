import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { useWalletAccesses } from '@/hooks/useWalletAccesses';
import { useUserCapabilities } from '@/hooks/useUserCapabilities';
import { fetchOrganizerBalanceSummary } from '@/services/finance.service';

export type DashboardKpis = {
  activeExperiences: number;
  ticketsSold: number;
  invitationsSent: number;
  scansToday: number;
  revenueFcfa: number;
};

export function useDashboardKpis() {
  const caps = useUserCapabilities();
  const { user } = useAuth();
  const eventsQuery = useOrganizerEvents();
  const walletQuery = useWalletAccesses();

  const balanceQuery = useQuery({
    queryKey: ['organizer-balance', user?.id],
    queryFn: () => fetchOrganizerBalanceSummary(user!.id),
    enabled: !!user?.id && caps.showFinance,
    staleTime: 60_000,
  });

  const kpis = useMemo((): DashboardKpis => {
    const events = eventsQuery.data ?? [];
    const active = events.filter((e) => e.status === 'published' || e.status === 'live').length;

    if (!caps.showOrganizerDashboard) {
      const accesses = walletQuery.data ?? [];
      return {
        activeExperiences: new Set(accesses.map((a) => a.eventId)).size,
        ticketsSold: accesses.filter((a) => a.passKind === 'ticket').length,
        invitationsSent: accesses.filter((a) => a.passKind === 'invitation').length,
        scansToday: accesses.filter((a) => a.status === 'used' || a.status === 'scanned').length,
        revenueFcfa: 0,
      };
    }

    const revenueFromBalance = balanceQuery.data?.availableFcfa;
    const revenueFromEvents = events.reduce(
      (s, e) => s + Math.round((e.metrics.revenueEur ?? 0) * 655),
      0,
    );

    return {
      activeExperiences: active,
      ticketsSold: events.reduce((s, e) => s + (e.analytics.ticketsSold ?? e.metrics.tickets), 0),
      invitationsSent: events.reduce((s, e) => s + e.analytics.invitationsSent, 0),
      scansToday: events.reduce((s, e) => s + e.metrics.scans, 0),
      revenueFcfa: revenueFromBalance ?? revenueFromEvents,
    };
  }, [
    caps.showOrganizerDashboard,
    eventsQuery.data,
    walletQuery.data,
    balanceQuery.data,
  ]);

  const isLoading = caps.showOrganizerDashboard
    ? eventsQuery.isLoading
    : eventsQuery.isLoading || walletQuery.isLoading;

  const isError = caps.showOrganizerDashboard
    ? eventsQuery.isError
    : eventsQuery.isError || walletQuery.isError;

  const error = caps.showOrganizerDashboard
    ? eventsQuery.error
    : eventsQuery.error ?? walletQuery.error;

  return {
    kpis,
    isLoading,
    isError,
    error,
    walletError: walletQuery.isError ? walletQuery.error : null,
    refetch: () => {
      void eventsQuery.refetch();
      void walletQuery.refetch();
      void balanceQuery.refetch();
    },
  };
}
