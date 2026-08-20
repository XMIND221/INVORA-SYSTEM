import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueCreateForm } from '@/components/professional/VenueCreateForm';

export default function ProfessionnelEtablissementCreerScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel' as Href}
          eyebrow="Professionnel"
          title="Créer mon établissement"
        />
      }
    >
      <VenueCreateForm />
    </MobileShell>
  );
}
