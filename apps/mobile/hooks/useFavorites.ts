import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import {
  listMyFavoriteEventIds,
  listMyFavorites,
  toggleFavorite,
  type FavoriteItem,
  type FavoriteKind,
} from '@/services/favorites.service';

const IDS_KEY = ['favorites', 'ids'] as const;
const LIST_KEY = ['favorites', 'list'] as const;

/**
 * Favoris utilisateur — source unique pour toggles + page Mes favoris.
 * AuthGate : session attendue ; sans user → état vide / no-op.
 */
export function useFavorites() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  const idsQuery = useQuery({
    queryKey: [...IDS_KEY, userId],
    queryFn: listMyFavoriteEventIds,
    enabled: !!userId,
    staleTime: 30_000,
  });

  const listQuery = useQuery({
    queryKey: [...LIST_KEY, userId],
    queryFn: listMyFavorites,
    enabled: !!userId,
    staleTime: 30_000,
  });

  const favoriteIds = new Set(idsQuery.data ?? []);

  const mutation = useMutation({
    mutationFn: async ({
      eventId,
      currentlyFavorite,
    }: {
      eventId: string;
      currentlyFavorite: boolean;
    }) => {
      if (!userId) throw new Error('Connectez-vous pour gérer vos favoris.');
      return toggleFavorite(eventId, userId, currentlyFavorite);
    },
    onMutate: async ({ eventId, currentlyFavorite }) => {
      await queryClient.cancelQueries({ queryKey: [...IDS_KEY, userId] });
      const prev = queryClient.getQueryData<string[]>([...IDS_KEY, userId]);
      const next = new Set(prev ?? []);
      if (currentlyFavorite) next.delete(eventId);
      else next.add(eventId);
      queryClient.setQueryData([...IDS_KEY, userId], Array.from(next));
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData([...IDS_KEY, userId], ctx.prev);
      feedback.error(err instanceof Error ? err.message : 'Favoris indisponibles');
    },
    onSuccess: (nowFavorite) => {
      feedback.success(nowFavorite ? 'Ajouté aux favoris' : 'Retiré des favoris');
      void queryClient.invalidateQueries({ queryKey: [...LIST_KEY, userId] });
      void queryClient.invalidateQueries({ queryKey: [...IDS_KEY, userId] });
    },
  });

  function isFavorite(eventId: string | null | undefined): boolean {
    if (!eventId) return false;
    return favoriteIds.has(eventId);
  }

  function toggle(eventId: string) {
    if (!userId) {
      feedback.error('Connectez-vous pour gérer vos favoris.');
      return;
    }
    mutation.mutate({ eventId, currentlyFavorite: isFavorite(eventId) });
  }

  const items = listQuery.data ?? [];
  const venues = items.filter((i) => i.kind === 'venue');
  const events = items.filter((i) => i.kind === 'event');

  return {
    userId,
    isLoading: idsQuery.isLoading || listQuery.isLoading,
    isRefreshing: idsQuery.isRefetching || listQuery.isRefetching,
    favoriteIds,
    items,
    venues,
    events,
    isFavorite,
    toggle,
    togglingId: mutation.isPending ? mutation.variables?.eventId : null,
    refetch: async () => {
      await Promise.all([idsQuery.refetch(), listQuery.refetch()]);
    },
  };
}

export type { FavoriteItem, FavoriteKind };
