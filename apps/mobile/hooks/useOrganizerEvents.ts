import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { filterInviterEvents } from '@/lib/accueil-home';
import {
  peekOrganizerEventsCache,
  readOrganizerEventsCache,
  writeOrganizerEventsCache,
} from '@/lib/perf/organizer-events-cache';
import { prefetchCoverUris } from '@/lib/perf/cover-prefetch';
import {
  getOrganizerEventsPage,
  ORGANIZER_EVENTS_PAGE_SIZE,
  type OrganizerEventListItem,
} from '@/services/events.service';

export type UseOrganizerEventsResult = {
  data: OrganizerEventListItem[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  isRefetching: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refetch: () => Promise<unknown>;
};

/**
 * Événements organisateur — 1ère page immédiate, pages suivantes à la demande
 * (onEndReached), hydrate depuis cache disque au cold start.
 */
export function useOrganizerEvents(): UseOrganizerEventsResult {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  const [diskSeed, setDiskSeed] = useState<OrganizerEventListItem[] | null>(() =>
    userId ? peekOrganizerEventsCache(userId) : null,
  );

  useEffect(() => {
    if (!userId) {
      setDiskSeed(null);
      return;
    }
    const peek = peekOrganizerEventsCache(userId);
    if (peek) {
      setDiskSeed(peek);
      return;
    }
    let cancelled = false;
    void readOrganizerEventsCache(userId).then((items) => {
      if (!cancelled && items?.length) setDiskSeed(items);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const query = useInfiniteQuery({
    queryKey: ['organizer-events', userId],
    queryFn: ({ pageParam }) => getOrganizerEventsPage(userId!, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    enabled: !!userId,
    staleTime: 60_000,
    gcTime: 30 * 60_000,
    retry: 2,
    placeholderData: diskSeed?.length
      ? {
          pages: [
            {
              items: diskSeed.slice(0, ORGANIZER_EVENTS_PAGE_SIZE),
              hasMore: diskSeed.length > ORGANIZER_EVENTS_PAGE_SIZE,
              page: 0,
            },
          ],
          pageParams: [0],
        }
      : undefined,
  });

  const data = useMemo(() => {
    if (!query.data?.pages?.length) {
      return diskSeed ? filterInviterEvents(diskSeed) : undefined;
    }
    const seen = new Set<string>();
    const flat: OrganizerEventListItem[] = [];
    for (const page of query.data.pages) {
      for (const item of page.items) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        flat.push(item);
      }
    }
    return filterInviterEvents(flat);
  }, [query.data, diskSeed]);

  // Prefetch covers de la fenêtre visible uniquement
  useEffect(() => {
    if (!data?.length) return;
    prefetchCoverUris(
      data
        .slice(0, ORGANIZER_EVENTS_PAGE_SIZE)
        .map((e) => e.coverUrl)
        .filter((u): u is string => Boolean(u?.match(/^https?:\/\//i))),
    );
  }, [data]);

  // Persiste ce qui est déjà chargé (pages vues), pas un dump plein auto
  useEffect(() => {
    if (!userId || !data?.length) return;
    if (!query.isFetched) return;
    const t = setTimeout(() => {
      void writeOrganizerEventsCache(userId, data);
    }, 800);
    return () => clearTimeout(t);
  }, [userId, data, query.isFetched]);

  const refetch = useCallback(async () => {
    await queryClient.resetQueries({ queryKey: ['organizer-events', userId] });
    return query.refetch();
  }, [query, queryClient, userId]);

  const fetchNextPage = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      void query.fetchNextPage();
    }
  }, [query]);

  const isLoading = query.isLoading && !diskSeed?.length;

  return {
    data,
    isLoading,
    isError: query.isError,
    error: query.error instanceof Error ? query.error : null,
    isRefetching: query.isRefetching,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: !!query.hasNextPage,
    fetchNextPage,
    refetch,
  };
}
