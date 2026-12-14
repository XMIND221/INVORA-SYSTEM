import { VenueShell } from '@/components/professional/venue/VenueShell';
import { OfferBatchCreateWorkspace } from '@/components/professional/OfferBatchCreateWorkspace';

/** Créer un ou plusieurs accès. */
export default function Screen() {
  return (
    <VenueShell back="/(tabs)/compte/professionnel/etablissement/offres" keyboard>
      <OfferBatchCreateWorkspace />
    </VenueShell>
  );
}
