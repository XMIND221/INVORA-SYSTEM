import { useLocalSearchParams, type Href } from 'expo-router';
import { EventBroadcastWorkspace } from '@/components/broadcast/EventBroadcastWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { useTheme } from '@/hooks/useTheme';

/** « Prévenir les invités » : message WhatsApp à tous les invités d'un événement. */
export function PrevenirInvitesScreen() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = String(id ?? '');
  return (
    <MobileShell
      showTabs
      header={<ScreenHeader back={`/(tabs)/evenements/${eventId}` as Href} eyebrow="Piloter" title="Prévenir les invités" />}
    >
      <EventBroadcastWorkspace eventId={eventId} />
    </MobileShell>
  );
}
