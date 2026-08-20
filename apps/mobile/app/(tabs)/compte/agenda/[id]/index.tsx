import { useLocalSearchParams, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { AgendaEventDetailWorkspace } from '@/components/visitor/AgendaEventDetailWorkspace';
import { ErrorState } from '@/components/states/ErrorState';

const AGENDA_INDEX = '/(tabs)/compte/agenda' as Href;

export default function AgendaEventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = typeof id === 'string' ? id : Array.isArray(id) ? id[0] : '';

  return (
    <MobileShell
      header={<ScreenHeader back={AGENDA_INDEX} eyebrow="Agenda" title="Détail" />}
      scroll
    >
      {eventId ? (
        <AgendaEventDetailWorkspace eventId={eventId} />
      ) : (
        <ErrorState message="Identifiant d’événement manquant." />
      )}
    </MobileShell>
  );
}
