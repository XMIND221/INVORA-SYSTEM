import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { TeamSmartHub } from '@/components/team/TeamSmartHub';
import { getOrganizerEventById } from '@/services/events.service';
import {
  fetchTeamDashboardSafe,
  listTeamAnnouncementsSafe,
  listTeamMembersSafe,
} from '@/services/event-team.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { useAuth } from '@/contexts/AuthContext';

export default function EventTeamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const eventId = String(id ?? '');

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
  const eventTitle = event?.title ?? settings?.title ?? '…';
  const coverUrl = event?.coverUrl ?? settings?.coverUrl;
  const loading = !eventId || (eventQuery.isLoading && !event && !settings);

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="equipe"
      universe={universe}
      title="Équipe & badges"
      subtitle="Staff terrain"
      eventTitle={eventTitle}
      coverUrl={coverUrl}
      isLoading={loading}
      isError={false}
      onRetry={refresh}
    >
      <TeamSmartHub
        eventId={eventId}
        universe={universe}
        dashboard={dashboardQuery.data}
        members={membersQuery.data ?? []}
        announcements={announcementsQuery.data ?? dashboardQuery.data?.recentAnnouncements ?? []}
        onRefresh={refresh}
      />
    </HubScreenLayout>
  );
}
