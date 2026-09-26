import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import { VenueDashboardWorkspace } from '@/components/professional/VenueDashboardWorkspace';

export default function ProfessionnelEtablissementScreen() {
  return (
    <MobileShell showTabs header={<ScreenHeader back="/(tabs)/compte/professionnel" title="Espace établissement" eyebrow="Établissement" right={<LeaveVenueSpacesButton />} />}>
      <VenueDashboardWorkspace />
    </MobileShell>
  );
}
