import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueRevenueWorkspace } from '@/components/professional/VenueRevenueWorkspace';

export default function ProfessionnelRevenusScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Établissement"
          title="Revenus"
        />
      }
    >
      <VenueRevenueWorkspace />
    </MobileShell>
  );
}
