import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ProfessionalApplicationForm } from '@/components/professional/ProfessionalApplicationForm';

export default function ProfessionnelDemandeScreen() {
  return (
    <MobileShell
      keyboard
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel' as Href}
          eyebrow="Professionnel"
          title="Publier un établissement"
        />
      }
    >
      <ProfessionalApplicationForm />
    </MobileShell>
  );
}
