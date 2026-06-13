import { useLocalSearchParams, Redirect, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { AddTicketTypePanel } from '@/components/ticket-hub/AddTicketTypePanel';
import { TicketTypeList } from '@/components/ticket-hub/TicketTypeList';
import { TicketsDashboard } from '@/components/ticket-hub/TicketsDashboard';
import { VendreSmartHub } from '@/components/ticket-hub/VendreSmartHub';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchHubBillets } from '@/services/hub-operations.service';
import { useAuth } from '@/contexts/AuthContext';

export default function ExperienceBilletsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const dataQuery = useQuery({
    queryKey: ['hub-billets', eventId],
    queryFn: () => fetchHubBillets(eventId),
    enabled: !!eventId,
  });

  const event = eventQuery.data;
  if (event && event.universe === 'inviter') {
    return <Redirect href={`/(tabs)/evenements/${eventId}/invitations`} />;
  }

  const data = dataQuery.data;
  const eventPublished = ['published', 'live', 'ended'].includes(event?.status ?? '');
  const eventOnSale = event?.status === 'live';

  function refresh() {
    void eventQuery.refetch();
    void dataQuery.refetch();
  }

  function openCreate() {
    router.push(`/(tabs)/evenements/${eventId}/billets/create` as never);
  }

  function openType(typeId: string) {
    router.push(`/(tabs)/evenements/${eventId}/billets/${typeId}` as never);
  }

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="billets"
      universe="vendre"
      title="Billets"
      subtitle="Types, prix & stock"
      eventTitle={event?.title ?? '…'}
      coverUrl={event?.coverUrl}
      isLoading={eventQuery.isLoading || dataQuery.isLoading}
      isError={eventQuery.isError || dataQuery.isError}
      error={eventQuery.error ?? dataQuery.error}
      onRetry={refresh}
    >
      {data ? (
        <>
          <VendreSmartHub
            eventId={eventId}
            data={data}
            eventPublished={eventPublished}
            eventOnSale={eventOnSale}
            onCreateTicket={openCreate}
          />
          <TicketsDashboard data={data} />
          <TicketTypeList data={data} onCreate={openCreate} onOpenType={openType} />
        </>
      ) : null}
    </HubScreenLayout>
  );
}
