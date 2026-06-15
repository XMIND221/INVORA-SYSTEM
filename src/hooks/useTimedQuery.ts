import {
  useQuery,
  type QueryKey,
  type UseQueryOptions,
  type UseQueryResult,
} from '@tanstack/react-query';
import { withFetchTimeout } from '@/lib/fetch-timeout';

export const QUERY_TIMEOUT_MS = 15_000;

type TimedQueryOptions<T> = Omit<
  UseQueryOptions<T, Error, T, QueryKey>,
  'queryFn'
> & {
  queryFn: () => Promise<T>;
  timeoutMs?: number;
};

export function useTimedQuery<T>(options: TimedQueryOptions<T>): UseQueryResult<T, Error> {
  const { queryFn, timeoutMs = QUERY_TIMEOUT_MS, retry = 1, ...rest } = options;

  return useQuery({
    ...rest,
    queryFn: () => withFetchTimeout(queryFn(), timeoutMs),
    retry,
  });
}

/** État bloquant initial (requête activée, pas encore de réponse ni d’erreur). */
export function isQueryBlocking(
  query: { isLoading: boolean; isError: boolean },
  enabled = true,
): boolean {
  return enabled && query.isLoading && !query.isError;
}
