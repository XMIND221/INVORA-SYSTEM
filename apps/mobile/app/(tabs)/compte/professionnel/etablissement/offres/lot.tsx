import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { OfferBatchCreateWorkspace } from '@/components/professional/OfferBatchCreateWorkspace';

export default function ProfessionnelOffresLotScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement/offres' as Href}
          eyebrow="Offres"
          title="Créer un ou plusieurs accès"
        />
      }
    >
      <OfferBatchCreateWorkspace />
    </MobileShell>
  );
}
