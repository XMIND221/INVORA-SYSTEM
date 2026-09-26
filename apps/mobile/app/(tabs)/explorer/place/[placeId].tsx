import { VisitorPlaceDetailWorkspace } from '@/components/visitor/VisitorPlaceDetailWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';

export default function ExplorerPlaceScreen() {
  return (
    <MobileShell showTabs scroll={false} ambient={false}>
      <VisitorPlaceDetailWorkspace />
    </MobileShell>
  );
}
