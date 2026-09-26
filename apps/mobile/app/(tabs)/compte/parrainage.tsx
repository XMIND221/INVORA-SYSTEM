import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ReferralPartnerWorkspace } from '@/components/referral/ReferralPartnerWorkspace';

export default function CompteParrainageScreen() {
  return (
    <MobileShell
      keyboard
      showTabs
      header={
        <ScreenHeader
          back={'/(tabs)/compte' as Href}
          eyebrow="Parrainage Gagnant"
          title="Espace partenaire"
        />
      }
    >
      <ReferralPartnerWorkspace />
    </MobileShell>
  );
}
