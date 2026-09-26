import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { AgendaWorkspace } from '@/components/visitor/AgendaWorkspace';

export default function CompteAgendaScreen() {
  return (
    <MobileShell
      showTabs
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Mon agenda" />}
      scroll
    >
      <AgendaWorkspace />
    </MobileShell>
  );
}
