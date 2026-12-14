import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueTeamWorkspace } from '@/components/professional/VenueTeamWorkspace';

/** Équipe — personnes qui accueillent et scannent sur place. */
export default function Screen() {
  return (
    <VenueShell keyboard>
      <VenueTeamWorkspace />
    </VenueShell>
  );
}
