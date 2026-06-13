import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { DistributionCenter } from '@/components/distribution/DistributionCenter';
import { PublicDistributionCenter } from '@/components/distribution/PublicDistributionCenter';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { getOrganizerEventById } from '@/services/events.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { useAuth } from '@/contexts/AuthContext';

export default function ExperienceDistributionScreen() {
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

  const event = eventQuery.data;
  const settings = settingsQuery.data;
  const universe =
    event?.universe === 'vendre' || settings?.universe === 'vendre' ? 'vendre' : 'inviter';
  const eventTitle = event?.title ?? settings?.title ?? '…';
  const coverUrl = event?.coverUrl ?? settings?.coverUrl;
  const slug = event?.slug ?? eventId;

  const refresh = () => {
    void eventQuery.refetch();
    void settingsQuery.refetch();
  };

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="pass"
      universe={universe}
      title="Distribution"
      subtitle={universe === 'vendre' ? 'Lien public & partage' : 'Envoyer les cartes'}
      eventTitle={eventTitle}
      coverUrl={coverUrl}
      isLoading={!eventId || (eventQuery.isLoading && !event && !settings)}
      isError={eventQuery.isError}
      error={eventQuery.error}
      onRetry={refresh}
    >
      {universe === 'vendre' ? (
        <PublicDistributionCenter eventId={eventId} eventTitle={eventTitle} slug={slug} />
      ) : (
        <DistributionCenter eventId={eventId} eventTitle={eventTitle} onRefresh={refresh} />
      )}
    </HubScreenLayout>
  );
}
