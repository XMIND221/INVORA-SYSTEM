import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { VisitorExplorerWorkspace } from '@/components/visitor/VisitorExplorerWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';

export default function ExplorerScreen() {
  if (!showEstablishmentSurfaces()) return <Redirect href="/(tabs)/accueil" />;
  return (
    <MobileShell showTabs scroll={false} ambient={false} backgroundColor="#100F17">
      <StatusBar style="light" />
      <VisitorExplorerWorkspace />
    </MobileShell>
  );
}
