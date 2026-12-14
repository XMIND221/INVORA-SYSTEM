import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { VenueCreateForm } from '@/components/professional/VenueCreateForm';

export default function ProfessionnelEtablissementCreerScreen() {
  return (
    <MobileShell
      keyboard
      scroll={false}
      style={{ paddingBottom: 0 }}
      header={
        <ScreenHeader
          back={'/(tabs)/compte/professionnel' as Href}
          transparent
          brand
        />
      }
    >
      <VenueCreateForm />
    </MobileShell>
  );
}
