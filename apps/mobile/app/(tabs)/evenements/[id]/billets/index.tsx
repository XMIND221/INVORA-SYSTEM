import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueOffersWorkspace } from '@/components/professional/VenueOffersWorkspace';

export default function EvenementBilletsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const eventId = String(id ?? '');

  return (
    <MobileShell
      header={
        <ScreenHeader
          back={`/(tabs)/evenements/${eventId}` as Href}
          eyebrow="Événement"
          title="Billets"
        />
      }
    >
      <VenueOffersWorkspace
        eventId={eventId}
        onCreatePress={() => router.push(`/(tabs)/evenements/${eventId}/billets/create` as Href)}
        onOfferPress={(offerId) => router.push(`/(tabs)/evenements/${eventId}/billets/${offerId}` as Href)}
      />
    </MobileShell>
  );
}
