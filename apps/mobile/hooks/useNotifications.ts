import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
} from '@/services/notifications.service';

const LIST_KEY = ['notifications', 'list'] as const;
const UNREAD_KEY = ['notifications', 'unread'] as const;

/**
 * Centre de notifications — liste + unread + mark read.
 * Refresh léger au retour premier plan (pas de polling agressif).
 */
export function useNotifications() {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: [...LIST_KEY, userId],
    queryFn: () => getNotifications(50),
    enabled: !!userId,
    staleTime: 30_000,
  });

  const unreadQuery = useQuery({
    queryKey: [...UNREAD_KEY, userId],
    queryFn: getUnreadCount,
    enabled: !!userId,
    staleTime: 20_000,
  });

  const invalidate = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [...LIST_KEY, userId] }),
      queryClient.invalidateQueries({ queryKey: [...UNREAD_KEY, userId] }),
    ]);
  }, [queryClient, userId]);

  useEffect(() => {
    if (!userId) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void invalidate();
    });
    return () => sub.remove();
  }, [userId, invalidate]);

  const markReadMutation = useMutation({
    mutationFn: markAsRead,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: [...LIST_KEY, userId] });
      const prev = queryClient.getQueryData<Awaited<ReturnType<typeof getNotifications>>>([
        ...LIST_KEY,
        userId,
      ]);
      if (prev) {
        queryClient.setQueryData(
          [...LIST_KEY, userId],
          prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n)),
        );
      }
      const prevUnread = queryClient.getQueryData<number>([...UNREAD_KEY, userId]);
      if (typeof prevUnread === 'number' && prevUnread > 0) {
        queryClient.setQueryData([...UNREAD_KEY, userId], prevUnread - 1);
      }
      return { prev, prevUnread };
    },
    onError: (err, _id, ctx) => {
      if (ctx?.prev) queryClient.setQueryData([...LIST_KEY, userId], ctx.prev);
      if (typeof ctx?.prevUnread === 'number') {
        queryClient.setQueryData([...UNREAD_KEY, userId], ctx.prevUnread);
      }
      feedback.error(err instanceof Error ? err.message : 'Action impossible');
    },
    onSettled: () => {
      void invalidate();
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllAsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: [...LIST_KEY, userId] });
      const prev = queryClient.getQueryData<Awaited<ReturnType<typeof getNotifications>>>([
        ...LIST_KEY,
        userId,
      ]);
      const now = new Date().toISOString();
      if (prev) {
        queryClient.setQueryData(
          [...LIST_KEY, userId],
          prev.map((n) => ({ ...n, readAt: n.readAt ?? now })),
        );
      }
      queryClient.setQueryData([...UNREAD_KEY, userId], 0);
      return { prev };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData([...LIST_KEY, userId], ctx.prev);
      feedback.error(err instanceof Error ? err.message : 'Action impossible');
    },
    onSettled: () => {
      void invalidate();
    },
  });

  return {
    userId,
    notifications: listQuery.data ?? [],
    unreadCount: unreadQuery.data ?? 0,
    isLoading: listQuery.isLoading || unreadQuery.isLoading,
    isRefreshing: listQuery.isRefetching || unreadQuery.isRefetching,
    error: listQuery.error ?? unreadQuery.error,
    markAsRead: (id: string) => markReadMutation.mutate(id),
    markAllAsRead: () => markAllMutation.mutate(),
    refresh: invalidate,
  };
}
