import type { QueryClient } from '@tanstack/react-query';

/** Aligné sur VisitorAccueilWorkspace / useExplorerSearch / usePublishedVenueProfile. */
export const VISITOR_ACCUEIL_VENUES_QUERY_KEY = ['visitor-accueil-venues'] as const;
export const EXPLORER_SEARCH_QUERY_PREFIX = ['explorer-search'] as const;
export const PUBLISHED_VENUE_QUERY_PREFIX = ['published-venue'] as const;
export const PUBLIC_OFFERS_QUERY_PREFIX = ['public-offers'] as const;

/** Après publication d’un lieu ou d’un accès — le visiteur ne doit pas voir un cache de 30 s. */
export async function invalidateVisitorDiscovery(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: EXPLORER_SEARCH_QUERY_PREFIX }),
    queryClient.invalidateQueries({ queryKey: VISITOR_ACCUEIL_VENUES_QUERY_KEY }),
    queryClient.invalidateQueries({ queryKey: PUBLISHED_VENUE_QUERY_PREFIX }),
    queryClient.invalidateQueries({ queryKey: PUBLIC_OFFERS_QUERY_PREFIX }),
  ]);
}
