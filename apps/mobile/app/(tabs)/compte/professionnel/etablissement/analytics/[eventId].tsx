import { useLocalSearchParams } from 'expo-router';
import { VenueShell } from '@/components/professional/venue/VenueShell';
import { EventAnalyticsWorkspace } from '@/components/professional/EventAnalyticsWorkspace';

/** Statistiques — ventes, accès et entrées de l'établissement. */
export default function Screen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const id = Array.isArray(eventId) ? eventId[0] : eventId;

  return (
    <VenueShell>
      <EventAnalyticsWorkspace eventId={id ?? ''} />
    </VenueShell>
  );
}
