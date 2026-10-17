import { SupportWorkspace } from '@/components/compte/SupportWorkspace';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { useTheme } from '@/hooks/useTheme';

export default function CompteSupportScreen() {
  useTheme();
  return (
    <MobileShell
      showTabs
      scroll={false}
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Assistance" />}
    >
      <SupportWorkspace />
    </MobileShell>
  );
}
