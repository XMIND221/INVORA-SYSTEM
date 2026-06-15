import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/services/notification.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';
import type { NotificationPreferences } from '@/types/notifications';

export function useNotificationPreferences() {
  const query = useTimedQuery({
    queryKey: ['notification-preferences'],
    queryFn: () => notificationService.fetchPreferences(),
    staleTime: 60_000,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, true),
  };
}

export function useSaveNotificationPreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prefs: Partial<NotificationPreferences>) =>
      notificationService.savePreferences(prefs),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notification-preferences'] });
    },
  });
}
