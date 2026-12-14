import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenuePartnerWorkspace } from '@/components/professional/VenuePartnerWorkspace';

/** Mode partenaire — l'établissement propose INVORA à ceux qui viennent chez lui. */
export default function Screen() {
  return (
    <VenueShell>
      <VenuePartnerWorkspace />
    </VenueShell>
  );
}
