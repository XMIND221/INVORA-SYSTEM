import { useLocalSearchParams, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { TicketCheckoutWorkspace } from '@/components/visitor/TicketCheckoutWorkspace';

export default function ExplorerEtablissementCheckoutScreen() {
  const { eventId, title } = useLocalSearchParams<{ eventId?: string; title?: string }>();
  const id = eventId ? String(eventId) : '';
  const back = (
    id
      ? {
          pathname: '/(tabs)/explorer/etablissement/[eventId]',
          params: { eventId: id, ...(title ? { title: String(title) } : {}) },
        }
      : '/(tabs)/explorer'
  ) as Href;

  return (
    <MobileShell
      keyboard
      header={<ScreenHeader back={back} eyebrow="Checkout" title="Récapitulatif" />}
    >
      <TicketCheckoutWorkspace />
    </MobileShell>
  );
}
