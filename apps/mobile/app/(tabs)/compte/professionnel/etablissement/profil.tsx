import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import { VenueEstablishmentProfileWorkspace } from '@/components/professional/VenueEstablishmentProfileWorkspace';

/** Profil établissement — identité publique du lieu (distinct du compte personnel). */
export default function ProfessionnelEtablissementProfilScreen() {
  return (
    <MobileShell
      showTabs
      scroll={false}
      header={
        <ScreenHeader
          back="/(tabs)/compte/professionnel/etablissement"
          eyebrow="Établissement"
          title="Profil lieu"
          right={<LeaveVenueSpacesButton />}
        />
      }
    >
      <VenueEstablishmentProfileWorkspace />
    </MobileShell>
  );
}
