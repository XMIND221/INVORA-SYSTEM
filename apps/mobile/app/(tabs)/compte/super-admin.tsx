import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { SuperAdminWorkspace } from '@/components/admin/SuperAdminWorkspace';
import { useTheme } from '@/hooks/useTheme';

export default function CompteSuperAdminScreen() {
  useTheme();
  return (
    <MobileShell
      showTabs
      scroll={false}
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Administration" />}
    >
      <SuperAdminWorkspace />
    </MobileShell>
  );
}
