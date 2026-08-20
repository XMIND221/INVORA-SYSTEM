import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchEventActivityFeed } from '@/services/experience-activity.service';
import { fetchEventFinanceSummary } from '@/services/experience-finance.service';
import { fetchEventPartnerSummary } from '@/services/experience-partner.service';
import {
  buildHubKpis,
  fetchEventMetricsRaw,
  fetchInviterHubSummary,
  fetchScannerHubSummary,
  fetchVendreHubSummary,
} from '@/services/experience-hub.service';
import { fetchHubInvitationsSafe } from '@/services/hub-operations.service';
import { fetchTeamHubSummary } from '@/services/event-team.service';

export function useExperienceHub(eventId: string | undefined) {
  const { user } = useAuth();
  const enabled = !!user?.id && !!eventId;

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, String(eventId)),
    enabled,
  });

  const event = eventQuery.data;
  const isInviter = event?.universe === 'inviter';
  const isVendre = event?.universe === 'vendre';

  const financeQuery = useQuery({
    queryKey: ['event-finance-summary', eventId, user?.id],
    queryFn: () => fetchEventFinanceSummary(String(eventId), user!.id),
    enabled: enabled && isVendre,
    staleTime: 45_000,
  });

  const partnerQuery = useQuery({
    queryKey: ['event-partner-summary', eventId],
    queryFn: () => fetchEventPartnerSummary(String(eventId)),
    enabled,
    staleTime: 60_000,
  });

  const inviterQuery = useQuery({
    queryKey: ['event-inviter-summary', eventId],
    queryFn: async () => {
      const [metrics, invitations] = await Promise.all([
        fetchEventMetricsRaw(String(eventId)),
        fetchHubInvitationsSafe(String(eventId)),
      ]);
      return fetchInviterHubSummary(event!, metrics, invitations);
    },
    enabled: enabled && isInviter && !!event,
  });

  const vendreQuery = useQuery({
    queryKey: ['event-vendre-summary', eventId],
    queryFn: () => fetchVendreHubSummary(String(eventId)),
    enabled: enabled && isVendre,
    staleTime: 30_000,
  });

  const scannerQuery = useQuery({
    queryKey: ['event-scanner-summary', eventId],
    queryFn: () => fetchScannerHubSummary(String(eventId)),
    enabled,
    staleTime: 15_000,
    refetchInterval: 30_000,
  });

  const activityQuery = useQuery({
    queryKey: ['event-activity-feed', eventId],
    queryFn: () => fetchEventActivityFeed(String(eventId)),
    enabled,
    staleTime: 45_000,
  });

  const teamQuery = useQuery({
    queryKey: ['event-team-summary', eventId],
    queryFn: () => fetchTeamHubSummary(String(eventId)),
    enabled,
    staleTime: 20_000,
    refetchInterval: 30_000,
  });

  const kpis =
    event && partnerQuery.data
      ? buildHubKpis(
          event,
          isVendre ? (financeQuery.data?.organizerNetFcfa ?? 0) : 0,
          partnerQuery.data.activePartners,
        )
      : null;

  const refetchAll = () => {
    void eventQuery.refetch();
    void financeQuery.refetch();
    void partnerQuery.refetch();
    void scannerQuery.refetch();
    void teamQuery.refetch();
    void activityQuery.refetch();
    if (isInviter) void inviterQuery.refetch();
    if (isVendre) void vendreQuery.refetch();
  };

  return {
    event,
    kpis,
    finance: financeQuery.data,
    partners: partnerQuery.data,
    inviter: inviterQuery.data,
    vendre: vendreQuery.data,
    scanner: scannerQuery.data,
    activity: activityQuery.data ?? [],
    team: teamQuery.data,
    isLoading: eventQuery.isLoading && !event,
    isError: eventQuery.isError,
    error: eventQuery.error,
    queries: {
      finance: financeQuery,
      partners: partnerQuery,
      inviter: inviterQuery,
      vendre: vendreQuery,
      scanner: scannerQuery,
      team: teamQuery,
      activity: activityQuery,
    },
    refetch: refetchAll,
  };
}
