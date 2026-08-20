import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueTeamWorkspace } from '@/components/professional/VenueTeamWorkspace';

export default function ProfessionnelEquipeScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Établissement"
          title="Équipe"
        />
      }
    >
      <VenueTeamWorkspace />
    </MobileShell>
  );
}
