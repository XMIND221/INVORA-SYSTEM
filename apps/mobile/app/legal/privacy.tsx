import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LegalDocumentWorkspace } from '@/components/legal/LegalDocumentWorkspace';
import { useAuth } from '@/contexts/AuthContext';
import { PRIVACY_DOCUMENT } from '@/lib/legal-copy';

export default function LegalPrivacyScreen() {
  const { session } = useAuth();
  const back = (session ? '/(tabs)/compte' : '/auth/enter') as Href;

  return (
    <MobileShell header={<ScreenHeader back={back} eyebrow="Légal" title={PRIVACY_DOCUMENT.title} />}>
      <LegalDocumentWorkspace document={PRIVACY_DOCUMENT} />
    </MobileShell>
  );
}
