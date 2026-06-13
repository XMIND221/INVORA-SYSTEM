import { useLocalSearchParams, Redirect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { InviterSmartHub } from '@/components/invitations/InviterSmartHub';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { GUEST_ACCESS_TYPES } from '@/lib/access-types';
import { getOrganizerEventById } from '@/services/events.service';
import {
  fetchHubEventSettings,
  fetchHubInvitationsSafe,
  fetchHubParticipants,
} from '@/services/hub-operations.service';
import { useAuth } from '@/contexts/AuthContext';

export default function ExperienceInvitationsScreen() {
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

  const dataQuery = useQuery({
    queryKey: ['hub-invitations', eventId],
    queryFn: () => fetchHubInvitationsSafe(eventId),
    enabled: !!eventId,
  });

  const participantsQuery = useQuery({
    queryKey: ['hub-participants', eventId],
    queryFn: () => fetchHubParticipants(eventId),
    enabled: !!eventId,
  });

  const refresh = () => {
    void eventQuery.refetch();
    void settingsQuery.refetch();
    void dataQuery.refetch();
    void participantsQuery.refetch();
  };

  const event = eventQuery.data;
  const settings = settingsQuery.data;
  const universe =
    event?.universe === 'vendre' || settings?.universe === 'vendre' ? 'vendre' : 'inviter';

  if (universe === 'vendre' && (event || settings)) {
    return <Redirect href={`/(tabs)/evenements/${eventId}/billets`} />;
  }

  const eventTitle = event?.title ?? settings?.title ?? '…';
  const coverUrl = event?.coverUrl ?? settings?.coverUrl;
  const slug = event?.slug ?? eventId;
  const data = dataQuery.data;
  const participants = participantsQuery.data;
  const guestCodes = new Set(GUEST_ACCESS_TYPES.map((r) => r.code));

  const guestsAdded =
    participants?.rows
      .filter((r) => guestCodes.has(r.code))
      .reduce((sum, r) => sum + r.issued, 0) ??
    data?.total ??
    0;

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="invitations"
      universe="inviter"
      title="Invitations"
      subtitle="Distribuer des accès"
      eventTitle={eventTitle}
      coverUrl={coverUrl}
      isLoading={!eventId}
      isError={false}
      onRetry={refresh}
    >
      <InviterSmartHub
        eventId={eventId}
        eventTitle={eventTitle}
        slug={slug}
        data={data}
        guestsAdded={guestsAdded}
        onRefresh={refresh}
      />
    </HubScreenLayout>
  );
}
