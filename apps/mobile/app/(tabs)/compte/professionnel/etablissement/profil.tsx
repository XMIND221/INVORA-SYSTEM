import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueEstablishmentProfileWorkspace } from '@/components/professional/VenueEstablishmentProfileWorkspace';

/** Profil — identité publique du lieu (distinct du compte personnel). */
export default function Screen() {
  return (
    <VenueShell>
      <VenueEstablishmentProfileWorkspace />
    </VenueShell>
  );
}
