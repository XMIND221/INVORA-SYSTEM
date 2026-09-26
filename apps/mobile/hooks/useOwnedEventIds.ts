import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { listOwnedEventIds } from '@/services/events.service';

/** Ids des événements / lieux dont l’utilisateur est organisateur. */
export function useOwnedEventIds() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: ['owned-event-ids', userId],
    queryFn: () => listOwnedEventIds(userId!),
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}
