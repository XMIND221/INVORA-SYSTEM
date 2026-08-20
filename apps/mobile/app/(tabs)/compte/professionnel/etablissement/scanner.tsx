import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueScannerWorkspace } from '@/components/professional/VenueScannerWorkspace';

/** Scanner établissement — header Accueil (eyebrow + titre) via ScreenHeader aligné. */
export default function ProfessionnelScannerScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Contrôle d'accès"
          title="Scanner"
        />
      }
      scroll={false}
    >
      <VenueScannerWorkspace />
    </MobileShell>
  );
}
