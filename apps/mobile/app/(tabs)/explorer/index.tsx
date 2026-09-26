import { VisitorExplorerWorkspace } from '@/components/visitor/VisitorExplorerWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';

export default function ExplorerScreen() {
  return (
    <MobileShell showTabs scroll={false} ambient={false}>
      <VisitorExplorerWorkspace />
    </MobileShell>
  );
}
