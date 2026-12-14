import { VenueShell } from '@/components/professional/venue/VenueShell';
import { VenueAccessWorkspace } from '@/components/professional/VenueAccessWorkspace';

/** Accès — billets et passes de l'établissement. */
export default function Screen() {
  return (
    <VenueShell>
      <VenueAccessWorkspace />
    </VenueShell>
  );
}
