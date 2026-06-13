import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/contexts/RoleContext';
import { getOrganizerEvents } from '@/services/events.service';

export function useOrganizerEvents() {
  const { user } = useAuth();
  const { can } = useRole();
  const canViewEvents = can('events.view') || can('events.manage') || can('admin.global');
  return useQuery({
    queryKey: ['organizer-events', user?.id],
    queryFn: () => getOrganizerEvents(user!.id),
    enabled: !!user?.id && canViewEvents,
    staleTime: 30_000,
    retry: 2,
  });
}
