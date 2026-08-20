import type { Href } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { EventAnalyticsWorkspace } from '@/components/professional/EventAnalyticsWorkspace';

export default function ProfessionnelEventAnalyticsScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const id = Array.isArray(eventId) ? eventId[0] : eventId;

  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Espace établissement"
          title="Analytics"
        />
      }
    >
      <EventAnalyticsWorkspace eventId={id ?? ''} />
    </MobileShell>
  );
}
