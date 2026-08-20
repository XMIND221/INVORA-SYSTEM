import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { getOrganizerEventById } from '@/services/events.service';
import {
  fetchTeamDashboardSafe,
  listTeamAnnouncementsSafe,
  listTeamMembersSafe,
} from '@/services/event-team.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';

export function useEventTeamHub(eventId: string) {
  const { user } = useAuth();

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
    retry: 1,
  });

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId,
  });

  const dashboardQuery = useQuery({
    queryKey: ['event-team-dashboard', eventId],
    queryFn: () => fetchTeamDashboardSafe(eventId),
    enabled: !!eventId,
    refetchInterval: 20_000,
  });

  const membersQuery = useQuery({
    queryKey: ['event-team-members', eventId],
    queryFn: () => listTeamMembersSafe(eventId),
    enabled: !!eventId,
  });

  const announcementsQuery = useQuery({
    queryKey: ['event-team-announcements', eventId],
    queryFn: () => listTeamAnnouncementsSafe(eventId),
    enabled: !!eventId,
  });

  const refresh = () => {
    void eventQuery.refetch();
    void settingsQuery.refetch();
    void dashboardQuery.refetch();
    void membersQuery.refetch();
    void announcementsQuery.refetch();
  };

  const event = eventQuery.data;
  const settings = settingsQuery.data;
  const universe =
    event?.universe === 'vendre' || settings?.universe === 'vendre' ? 'vendre' : 'inviter';

  return {
    event,
    settings,
    universe,
    categorySlug: settings?.creativeCategory,
    eventTitle: event?.title ?? settings?.title ?? '…',
    coverUrl: event?.coverUrl ?? settings?.coverUrl,
    loading: !eventId || (eventQuery.isLoading && !event && !settings),
    refresh,
    dashboard: dashboardQuery.data,
    members: membersQuery.data ?? [],
    announcements: announcementsQuery.data ?? dashboardQuery.data?.recentAnnouncements ?? [],
  };
}
