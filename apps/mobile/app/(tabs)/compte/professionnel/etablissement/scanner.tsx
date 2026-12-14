import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueScannerWorkspace } from '@/components/professional/VenueScannerWorkspace';

/** Scanner — valide les accès présentés par les visiteurs. */
export default function Screen() {
  return (
    <VenueShell>
      <VenueScannerWorkspace />
    </VenueShell>
  );
}
