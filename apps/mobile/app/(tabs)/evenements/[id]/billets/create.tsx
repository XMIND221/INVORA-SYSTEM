import { useLocalSearchParams, Redirect, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AddTicketTypePanel } from '@/components/ticket-hub/AddTicketTypePanel';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { getOrganizerEventById } from '@/services/events.service';
import { useAuth } from '@/contexts/AuthContext';

export default function CreateTicketTypeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const event = eventQuery.data;
  if (event && event.universe === 'inviter') {
    return <Redirect href={`/(tabs)/evenements/${eventId}/invitations`} />;
  }

  function onCreated(typeId: string) {
    void queryClient.invalidateQueries({ queryKey: ['hub-billets', eventId] });
    router.replace(`/(tabs)/evenements/${eventId}/billets/${typeId}` as never);
  }

  function onCancel() {
    router.back();
  }

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="billets"
      universe="vendre"
      title="Nouveau billet"
      subtitle="Créer un type"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading}
      isError={eventQuery.isError}
      error={eventQuery.error}
      onRetry={() => void eventQuery.refetch()}
    >
      <AddTicketTypePanel eventId={eventId} onCreated={onCreated} onCancel={onCancel} />
    </HubScreenLayout>
  );
}
