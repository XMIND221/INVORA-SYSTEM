import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { OfferEditWorkspace } from '@/components/professional/OfferEditWorkspace';

export default function EvenementBilletsDetailScreen() {
  const { id, typeId } = useLocalSearchParams<{ id: string; typeId: string }>();
  const router = useRouter();
  const eventId = String(id ?? '');

  return (
    <MobileShell
      header={
        <ScreenHeader
          back={`/(tabs)/evenements/${eventId}/billets` as Href}
          eyebrow="Billets"
          title="Modifier l'offre"
        />
      }
    >
      <OfferEditWorkspace
        eventId={eventId}
        offerId={String(typeId ?? '')}
        onDeleted={() => router.replace(`/(tabs)/evenements/${eventId}/billets` as Href)}
      />
    </MobileShell>
  );
}
