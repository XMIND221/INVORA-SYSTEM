import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LegalDocumentWorkspace } from '@/components/legal/LegalDocumentWorkspace';
import { useAuth } from '@/contexts/AuthContext';
import { TERMS_DOCUMENT } from '@/lib/legal-copy';

export default function LegalTermsScreen() {
  const { session } = useAuth();
  const back = (session ? '/(tabs)/compte' : '/auth/enter') as Href;

  return (
    <MobileShell header={<ScreenHeader back={back} eyebrow="Légal" title={TERMS_DOCUMENT.title} />}>
      <LegalDocumentWorkspace document={TERMS_DOCUMENT} />
    </MobileShell>
  );
}
