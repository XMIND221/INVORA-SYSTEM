import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueSalesWorkspace } from '@/components/professional/VenueSalesWorkspace';

export default function ProfessionnelVentesScreen() {
  return (
    <MobileShell
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel/etablissement' as Href}
          eyebrow="Établissement"
          title="Ventes"
        />
      }
    >
      <VenueSalesWorkspace />
    </MobileShell>
  );
}
