import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueWorkspace } from '@/components/professional/VenueWorkspace';

export default function ProfessionnelEtablissementModifierScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back="/(tabs)/compte/professionnel/etablissement"
          eyebrow="Établissement"
          title="Modifier mon établissement"
        />
      }
    >
      <VenueWorkspace />
    </MobileShell>
  );
}
