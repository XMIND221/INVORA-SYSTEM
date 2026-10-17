import { useLocalSearchParams, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { VoraxIqWorkspace } from '@/components/vorax/VoraxIqWorkspace';
import { HubModuleGate } from '@/hooks/useHubModuleGuard';
import { useTheme } from '@/hooks/useTheme';
import { useVoraxIq } from '@/hooks/useVoraxIq';

export function VoraxIqScreen() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = String(id ?? '');
  const vorax = useVoraxIq(eventId);
  const { event, isLoading, refetch } = vorax.view;

  if (!event) {
    return (
      <MobileShell showTabs>
        {isLoading ? (
          <LoadingState variant="hub" />
        ) : (
          <ErrorState message="Événement introuvable ou accès refusé." onRetry={() => void refetch()} />
        )}
      </MobileShell>
    );
  }

  return (
    <MobileShell
      showTabs
      bg="inviter"
      keyboard
      header={<ScreenHeader back={`/(tabs)/evenements/${eventId}` as Href} eyebrow="Hub" title="VORAX IQ" />}
    >
      <HubModuleGate eventId={eventId} module="vorax">
        <VoraxIqWorkspace eventId={eventId} vorax={vorax} />
      </HubModuleGate>
    </MobileShell>
  );
}
