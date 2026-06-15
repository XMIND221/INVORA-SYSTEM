import { useLocalSearchParams, Redirect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { InviterGuestsHub } from '@/components/invitations/InviterGuestsHub';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { GUEST_ACCESS_TYPES } from '@/lib/access-types';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchHubInvitations, fetchHubParticipants } from '@/services/hub-operations.service';
import { useAuth } from '@/contexts/AuthContext';

export default function ExperienceInvitesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
    retry: 1,
  });

  const dataQuery = useQuery({
    queryKey: ['hub-invitations', eventId],
    queryFn: () => fetchHubInvitations(eventId),
    enabled: !!eventId,
  });

  const participantsQuery = useQuery({
    queryKey: ['hub-participants', eventId],
    queryFn: () => fetchHubParticipants(eventId),
    enabled: !!eventId,
  });

  const event = eventQuery.data;
  if (event?.universe === 'vendre') {
    return <Redirect href={`/(tabs)/evenements/${eventId}/billets`} />;
  }

  const refresh = () => {
    void eventQuery.refetch();
    void dataQuery.refetch();
    void participantsQuery.refetch();
  };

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
      activeId="invites"
      universe="inviter"
      title="Invités"
      subtitle="Liste & ajout"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading || dataQuery.isLoading}
      isError={eventQuery.isError || dataQuery.isError}
      error={eventQuery.error ?? dataQuery.error}
      onRetry={refresh}
    >
      <InviterGuestsHub
        eventId={eventId}
        data={data}
        guestsAdded={guestsAdded}
        onRefresh={refresh}
      />
    </HubScreenLayout>
  );
}
