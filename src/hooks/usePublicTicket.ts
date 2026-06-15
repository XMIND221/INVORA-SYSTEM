import { getPublicTicketByToken } from '@/services/tickets.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export function usePublicTicket(token: string | undefined) {
  const enabled = !!token;
  const query = useTimedQuery({
    queryKey: ['public-ticket', token],
    queryFn: () => getPublicTicketByToken(token!),
    enabled,
  });

  return { ...query, isBlocking: isQueryBlocking(query, enabled) };
}
