import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 60_000,
        gcTime: 1000 * 60 * 60 * 24,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
    },
  });
}

/**
 * React Query — cache mémoire + sync réseau.
 * Le cold-start events passe par `lib/perf/organizer-events-cache` (AsyncStorage),
 * sans dépendre de @tanstack/react-query-persist-client (souvent cassé sous Metro).
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(makeClient);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
