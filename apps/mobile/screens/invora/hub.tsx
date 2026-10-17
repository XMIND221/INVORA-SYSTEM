import { useLocalSearchParams, useRouter } from 'expo-router';
import { MotherCardHubWorkspace } from '@/components/event-hub/MotherCardHubWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { useInvoraEventView } from '@/hooks/useInvoraEventView';

export function HubEventScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { event, hub, isLoading, isError, refetch } = useInvoraEventView(id);

  if (isLoading && !event) {
    return (
      <MobileShell showTabs>
        <LoadingState variant="hub" />
      </MobileShell>
    );
  }

  if (isError || !event) {
    return (
      <MobileShell showTabs>
        <ErrorState message="Événement introuvable ou accès refusé." onRetry={refetch} />
      </MobileShell>
    );
  }

  return (
    <MobileShell
      showTabs
      bg="default"
      header={
        <ScreenHeader
          back="/(tabs)/accueil"
          transparent
          onBackPress={() => {
            router.replace('/(tabs)/accueil');
            return true;
          }}
        />
      }
    >
      <MotherCardHubWorkspace event={event} hub={hub} />
    </MobileShell>
  );
}
