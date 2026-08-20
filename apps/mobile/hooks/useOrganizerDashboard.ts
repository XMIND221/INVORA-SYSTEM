import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import {
  countEventsByBucket,
  snapshotFromEventBuckets,
  type OrganizerDashboardSnapshot,
} from '@/lib/organizer-dashboard';
import { fetchVendreHubSummary } from '@/services/experience-hub.service';
import { getOrganizerDashboardSnapshot } from '@/services/organizer-dashboard.service';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import { listTicketTypes, type TicketTypeRecord } from '@/services/ticket-types.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { ProfessionalApplication } from '@/types/professional-application';
import type { VendreHubSummary } from '@/types/experience-hub';

export const organizerDashboardQueryKey = (userId: string) =>
  ['organizer-dashboard', userId] as const;

/**
 * Dashboard organisateur — snapshot serveur + établissement pro + événements.
 * Pas de N+1 tickets. Pas de calcul financier client.
 */
export function useOrganizerDashboard() {
  const { user, profile } = useAuth();
  const userId = user?.id;
  const eventsQuery = useOrganizerEvents();

  const snapshotQuery = useQuery({
    queryKey: [...organizerDashboardQueryKey(userId ?? ''), 'snapshot'],
    queryFn: getOrganizerDashboardSnapshot,
    enabled: !!userId,
    staleTime: 30_000,
    retry: 1,
  });

  const venueQuery = useQuery({
    queryKey: [...organizerDashboardQueryKey(userId ?? ''), 'venue'],
    queryFn: async () => {
      const application = await professionalApplicationService.myApplication();
      if (!application?.venueEventId || !userId) {
        return {
          application,
          venue: null as OrganizerEventListItem | null,
          summary: null as VendreHubSummary | null,
          offers: [] as TicketTypeRecord[],
        };
      }
      const [venue, summary, offers] = await Promise.all([
        getMyVenue(userId, application.venueEventId),
        fetchVendreHubSummary(application.venueEventId),
        listTicketTypes(application.venueEventId),
      ]);
      return { application, venue, summary, offers };
    },
    enabled: !!userId,
    staleTime: 30_000,
  });

  const fallback = snapshotFromEventBuckets(
    countEventsByBucket(eventsQuery.data ?? []),
    {
      venueEventId: venueQuery.data?.application?.venueEventId ?? null,
      venueTitle: venueQuery.data?.venue?.title ?? null,
      venueStatus: venueQuery.data?.venue?.status ?? null,
      venueCoverUrl: venueQuery.data?.venue?.coverUrl ?? null,
      venueIsPublished: venueQuery.data?.venue?.status === 'published' || venueQuery.data?.venue?.status === 'live',
      ticketsSold: venueQuery.data?.summary?.ticketsSold,
      offersActive: venueQuery.data?.offers.filter((o) => o.isActive).length,
    },
  );

  const snapshot: OrganizerDashboardSnapshot = snapshotQuery.data ?? fallback

  const application: ProfessionalApplication | null = venueQuery.data?.application ?? null;

  return {
    user,
    profile,
    authenticated: !!userId,
    snapshot,
    snapshotFromServer: !!snapshotQuery.data,
    application,
    venue: venueQuery.data?.venue ?? null,
    summary: venueQuery.data?.summary ?? null,
    offers: venueQuery.data?.offers ?? [],
    events: eventsQuery.data ?? [],
    eventsQuery,
    loading:
      (!!userId && snapshotQuery.isLoading && !snapshotQuery.data && !snapshotQuery.isError) ||
      (!!userId && venueQuery.isLoading && !venueQuery.data),
    error: venueQuery.error ?? (snapshotQuery.isError && !venueQuery.data ? snapshotQuery.error : null),
    refetch: async () => {
      await Promise.all([snapshotQuery.refetch(), venueQuery.refetch(), eventsQuery.refetch()]);
    },
  };
}
