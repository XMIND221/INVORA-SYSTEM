import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { TicketCheckoutWorkspace } from '@/components/visitor/TicketCheckoutWorkspace';

export default function ExplorerEtablissementCheckoutScreen() {
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/explorer" eyebrow="Checkout" title="Récapitulatif" />}
    >
      <TicketCheckoutWorkspace />
    </MobileShell>
  );
}
