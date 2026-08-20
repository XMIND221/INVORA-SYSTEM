import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import type { EventOperationsConfig } from '@/lib/event-management-mode';
import { loadEventOperations } from '@/services/event-collaborators.service';

export function useEventOperations(eventId: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['event-operations', eventId],
    queryFn: () => loadEventOperations(eventId),
    enabled: !!eventId,
    staleTime: 20_000,
  });

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['event-operations', eventId] });
  }, [queryClient, eventId]);

  const config = query.data as EventOperationsConfig | null | undefined;

  return {
    config: config ?? null,
    loading: query.isLoading,
    refresh,
    isCollaborative: config?.managementMode === 'collaborative',
    isSolo: !config || config.managementMode === 'solo',
    collaborators: config?.collaborators ?? [],
    activity: config?.activity ?? [],
  };
}
