import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import { VenueScannerWorkspace } from '@/components/professional/VenueScannerWorkspace';

/** Scanner établissement — header Accueil (eyebrow + titre) via ScreenHeader aligné. */
export default function ProfessionnelScannerScreen() {
  return (
    <MobileShell
      showTabs
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Établissement"
          title="Scanner"
          right={<LeaveVenueSpacesButton />}
        />
      }
      scroll={false}
    >
      <VenueScannerWorkspace />
    </MobileShell>
  );
}
