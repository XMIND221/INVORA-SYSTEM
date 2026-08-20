import { useLocalSearchParams, type Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { OfferEditWorkspace } from '@/components/professional/OfferEditWorkspace';

export default function ProfessionnelOffreDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement/offres' as Href}
          eyebrow="Offres"
          title="Modifier l'offre"
        />
      }
    >
      <OfferEditWorkspace offerId={id} />
    </MobileShell>
  );
}
