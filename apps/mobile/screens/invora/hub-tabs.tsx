import { Redirect } from 'expo-router';
import { OrganizerAccessWorkspace } from '@/components/invitations/OrganizerAccessWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';

/** Accès organisateur — lien ou code pour récupérer une invitation. */
export function InvitationsHubScreen() {
  return (
    <MobileShell showTabs scroll={false}>
      <OrganizerAccessWorkspace />
    </MobileShell>
  );
}

/** Ancien onglet Statistiques → liste des événements. */
export function StatistiquesHubScreen() {
  return <Redirect href={'/(tabs)/evenements' as never} />;
}
