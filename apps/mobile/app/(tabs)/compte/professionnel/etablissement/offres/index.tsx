import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import { VenueOffersWorkspace } from '@/components/professional/VenueOffersWorkspace';

export default function ProfessionnelOffresScreen() {
  return (
    <MobileShell
      showTabs
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Établissement"
          title="Accès"
          right={<LeaveVenueSpacesButton />}
        />
      }
    >
      <VenueOffersWorkspace />
    </MobileShell>
  );
}
