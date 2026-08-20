import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { OfferCreateForm } from '@/components/professional/OfferCreateForm';

export default function ProfessionnelOffreCreerScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement/offres' as Href}
          eyebrow="Offres"
          title="Créer un billet ou un pass"
        />
      }
    >
      <OfferCreateForm />
    </MobileShell>
  );
}
