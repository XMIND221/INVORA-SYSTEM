import { useLocalSearchParams, Redirect, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { TicketTypeDetailSections } from '@/components/ticket-hub/TicketTypeDetailSections';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { getOrganizerEventById } from '@/services/events.service';
import { getTicketType } from '@/services/ticket-types.service';
import { useAuth } from '@/contexts/AuthContext';

export default function TicketTypeDetailScreen() {
  const { id, typeId } = useLocalSearchParams<{ id: string; typeId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const eventId = String(id ?? '');
  const ticketTypeId = String(typeId ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const typeQuery = useQuery({
    queryKey: ['ticket-type', eventId, ticketTypeId],
    queryFn: () => getTicketType(eventId, ticketTypeId),
    enabled: !!eventId && !!ticketTypeId,
  });

  const event = eventQuery.data;
  if (event && event.universe === 'inviter') {
    return <Redirect href={`/(tabs)/evenements/${eventId}/invitations`} />;
  }

  function refresh() {
    void typeQuery.refetch();
    void queryClient.invalidateQueries({ queryKey: ['hub-billets', eventId] });
  }

  function onDeleted() {
    void queryClient.invalidateQueries({ queryKey: ['hub-billets', eventId] });
    router.replace(`/(tabs)/evenements/${eventId}/billets` as never);
  }

  function onDuplicated(newId: string) {
    void queryClient.invalidateQueries({ queryKey: ['hub-billets', eventId] });
    router.replace(`/(tabs)/evenements/${eventId}/billets/${newId}` as never);
  }

  const type = typeQuery.data;

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="billets"
      universe="vendre"
      title={type?.name ?? 'Billet'}
      subtitle="Configuration"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading || typeQuery.isLoading}
      isError={eventQuery.isError || typeQuery.isError}
      error={eventQuery.error ?? typeQuery.error}
      onRetry={() => {
        void eventQuery.refetch();
        void typeQuery.refetch();
      }}
    >
      {type ? (
        <TicketTypeDetailSections
          eventId={eventId}
          type={type}
          onChanged={refresh}
          onDeleted={onDeleted}
          onDuplicated={onDuplicated}
        />
      ) : null}
    </HubScreenLayout>
  );
}
