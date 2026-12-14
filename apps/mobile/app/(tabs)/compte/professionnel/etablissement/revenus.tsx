import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueRevenueWorkspace } from '@/components/professional/VenueRevenueWorkspace';

/** Revenus — ce que l'établissement a encaissé. */
export default function Screen() {
  return (
    <VenueShell>
      <VenueRevenueWorkspace />
    </VenueShell>
  );
}
