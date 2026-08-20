import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueDashboardWorkspace } from '@/components/professional/VenueDashboardWorkspace';

export default function ProfessionnelEtablissementScreen() {
  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/compte/professionnel" title="Espace établissement" eyebrow="Professionnel" />}>
      <VenueDashboardWorkspace />
    </MobileShell>
  );
}
