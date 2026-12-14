import { useLocalSearchParams } from 'expo-router';
import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueOfferEditWorkspace } from '@/components/professional/VenueOfferEditWorkspace';

/** Modifier un accès existant. */
export default function Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <VenueShell back="/(tabs)/compte/professionnel/etablissement/offres" keyboard>
      <VenueOfferEditWorkspace offerId={id} />
    </VenueShell>
  );
}
