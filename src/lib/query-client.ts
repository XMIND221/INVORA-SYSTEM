import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
      /** Les hooks `useTimedQuery` ajoutent un timeout réseau (15 s). */
    },
    mutations: {
      retry: 0,
    },
  },
});
