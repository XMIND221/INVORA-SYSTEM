import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueDashboardWorkspace } from '@/components/professional/VenueDashboardWorkspace';

/** Accueil de l'espace établissement. */
export default function Screen() {
  return (
    <VenueShell back="/(tabs)/compte/professionnel">
      <VenueDashboardWorkspace />
    </VenueShell>
  );
}
