import { InvitationsHubWorkspace } from '@/components/invitations/InvitationsHubWorkspace';
import { StatistiquesHubWorkspace } from '@/components/statistiques/StatistiquesHubWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';

export function InvitationsHubScreen() {
  return (
    <MobileShell showTabs scroll={false}>
      <InvitationsHubWorkspace />
    </MobileShell>
  );
}

export function StatistiquesHubScreen() {
  return (
    <MobileShell showTabs scroll={false}>
      <StatistiquesHubWorkspace />
    </MobileShell>
  );
}
