import { useQuery } from '@tanstack/react-query';
import {
  getPublishedVenue,
  listPublicTicketTypesForVenue,
  type PublicOffer,
  type PublishedVenue,
} from '@/services/venue-discovery.service';

export const publishedVenueQueryKey = (eventId: string) =>
  ['published-venue', eventId] as const;
export const publicOffersQueryKey = (eventId: string) =>
  ['public-offers', eventId] as const;

/**
 * Profil public établissement — 1 appel venue + offres seulement si le lieu est publié.
 * Pas de N+1. staleTime aligné Explorer (30s).
 */
export function usePublishedVenueProfile(eventId: string | undefined) {
  const id = eventId?.trim() ?? '';

  const venueQuery = useQuery({
    queryKey: publishedVenueQueryKey(id),
    queryFn: () => getPublishedVenue(id),
    enabled: id.length > 0,
    staleTime: 30_000,
  });

  const venueReady = venueQuery.isSuccess && venueQuery.data != null;

  const offersQuery = useQuery({
    queryKey: publicOffersQueryKey(id),
    queryFn: () => listPublicTicketTypesForVenue(id),
    enabled: venueReady,
    staleTime: 30_000,
  });

  return {
    eventId: id,
    venue: (venueQuery.data ?? null) as PublishedVenue | null,
    offers: (offersQuery.data ?? []) as PublicOffer[],
    venueQuery,
    offersQuery,
    loading: venueQuery.isLoading || (venueReady && offersQuery.isLoading),
    venueError: venueQuery.error,
    offersError: offersQuery.error,
    refetch: async () => {
      const result = await venueQuery.refetch();
      if (result.data) await offersQuery.refetch();
    },
  };
}
