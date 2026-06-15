import { vendreService } from '@/services/vendre.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function useEventTicketTypes(eventKey: string | undefined) {
  const enabled = !!eventKey;
  const query = useTimedQuery({
    queryKey: ['ticket-types', eventKey],
    queryFn: async () => {
      const types = await vendreService.listTicketTypes(eventKey!);
      const status = await vendreService.getTicketingStatus(eventKey!);
      return { types, status };
    },
    enabled,
  });

  return { ...query, isBlocking: isQueryBlocking(query, enabled) };
}
