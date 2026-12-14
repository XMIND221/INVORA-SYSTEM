import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ProfessionalStatusWorkspace } from '@/components/professional/ProfessionalStatusWorkspace';

export default function ProfessionnelScreen() {
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte" transparent brand />}
    >
      <ProfessionalStatusWorkspace />
    </MobileShell>
  );
}
