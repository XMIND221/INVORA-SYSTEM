import { useCallback, useEffect, useMemo, useState } from 'react';
import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import {
  EXPLORER_SEARCH_DEBOUNCE_MS,
  createDefaultExplorerFilters,
  explorerSearchQueryKey,
  mergeSessionGpsIntoFilters,
  normalizeExplorerFilters,
  resetExplorerFilters,
  type ExplorerSearchFilters,
  type NormalizedExplorerFilters,
} from '@/lib/explorer-filters';
import { useVisitorLocation } from '@/hooks/useVisitorLocation';
import {
  searchPublishedVenuesNormalized,
  type PublishedVenue,
} from '@/services/venue-discovery.service';

export type UseExplorerSearchOptions = {
  /** Défaut 300 ms — debounce du texte uniquement. */
  debounceMs?: number;
  enabled?: boolean;
  /**
   * Injecte lat/lng session si absents et si nearest/rayon le requiert.
   * Ne demande PAS la permission GPS (autoRequest: false).
   */
  attachSessionGps?: boolean;
  staleTimeMs?: number;
};

export type UseExplorerSearchResult = {
  data: PublishedVenue[] | undefined;
  venues: PublishedVenue[];
  /** Filtres effectivement utilisés (après debounce + GPS session). */
  appliedFilters: NormalizedExplorerFilters | null;
  filtersError: string | null;
  loading: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  isRefetching: boolean;
  isEmpty: boolean;
  error: Error | null;
  hasNextPage: boolean;
  loadMore: () => void;
  refetch: () => Promise<unknown>;
  /** Relance la recherche courante sans reset des filtres. */
  refresh: () => Promise<unknown>;
  /** Retourne l’état initial des filtres (à appliquer côté UI Phase 5.3). */
  reset: () => NormalizedExplorerFilters;
  defaultFilters: NormalizedExplorerFilters;
};

/**
 * Recherche Explorer — React Query + debounce texte + pagination offset.
 * Ne pad pas avec preview. Ne calcule pas la dispo côté client.
 */
export function useExplorerSearch(
  filters: ExplorerSearchFilters = {},
  options?: UseExplorerSearchOptions,
): UseExplorerSearchResult {
  const debounceMs = options?.debounceMs ?? EXPLORER_SEARCH_DEBOUNCE_MS;
  const enabled = options?.enabled ?? true;
  const attachSessionGps = options?.attachSessionGps ?? true;
  const staleTimeMs = options?.staleTimeMs ?? 30_000;

  const visitorLoc = useVisitorLocation({ autoRequest: false });

  const [debouncedSearch, setDebouncedSearch] = useState(() =>
    typeof filters.search === 'string' ? filters.search : '',
  );

  useEffect(() => {
    const next = typeof filters.search === 'string' ? filters.search : '';
    const t = setTimeout(() => setDebouncedSearch(next), debounceMs);
    return () => clearTimeout(t);
  }, [filters.search, debounceMs]);

  const mergedInput = useMemo((): ExplorerSearchFilters => {
    const withSearch: ExplorerSearchFilters = {
      ...filters,
      search: debouncedSearch,
      // offset géré par infinite query
      offset: 0,
    };
    if (!attachSessionGps) return withSearch;
    return mergeSessionGpsIntoFilters(withSearch, visitorLoc.coords ?? null);
  }, [filters, debouncedSearch, attachSessionGps, visitorLoc.coords]);

  const normalized = useMemo(
    () => normalizeExplorerFilters(mergedInput),
    [mergedInput],
  );

  const filtersError = normalized.ok ? null : normalized.reason;
  const appliedFilters = normalized.ok ? normalized.filters : null;

  const query = useInfiniteQuery({
    queryKey: appliedFilters
      ? explorerSearchQueryKey(appliedFilters)
      : (['explorer-search', 'invalid', filtersError] as const),
    queryFn: async ({ pageParam }) => {
      if (!appliedFilters) {
        throw new Error(filtersError ?? 'invalid_filters');
      }
      return searchPublishedVenuesNormalized({
        ...appliedFilters,
        offset: pageParam,
      });
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) => {
      if (!appliedFilters) return undefined;
      if (lastPage.length < appliedFilters.limit) return undefined;
      return lastPageParam + appliedFilters.limit;
    },
    enabled: enabled && !!appliedFilters,
    staleTime: staleTimeMs,
    retry: 1,
    /** Évite un flash vide pendant une nouvelle recherche (Phase 5.3). */
    placeholderData: keepPreviousData,
  });

  const venues = useMemo(() => {
    if (!query.data?.pages?.length) return [];
    const seen = new Set<string>();
    const flat: PublishedVenue[] = [];
    for (const page of query.data.pages) {
      for (const item of page) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        flat.push(item);
      }
    }
    return flat;
  }, [query.data]);

  const loadMore = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      void query.fetchNextPage();
    }
  }, [query]);

  const refresh = useCallback(() => query.refetch(), [query]);

  const reset = useCallback(() => resetExplorerFilters(), []);

  const error =
    filtersError != null
      ? new Error(filtersError)
      : query.error instanceof Error
        ? query.error
        : query.error
          ? new Error(String(query.error))
          : null;

  const isLoading = query.isLoading && enabled && !!appliedFilters;
  const isEmpty =
    !isLoading &&
    !query.isFetching &&
    error == null &&
    filtersError == null &&
    venues.length === 0 &&
    query.isFetched;

  return {
    data: query.data ? venues : undefined,
    venues,
    appliedFilters,
    filtersError,
    loading: isLoading,
    isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    isRefetching: query.isRefetching,
    isEmpty,
    error,
    hasNextPage: !!query.hasNextPage,
    loadMore,
    refetch: refresh,
    refresh,
    reset,
    defaultFilters: createDefaultExplorerFilters(),
  };
}
