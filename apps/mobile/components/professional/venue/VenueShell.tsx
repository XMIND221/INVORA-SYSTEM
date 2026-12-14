/**
 * Cadre commun des écrans de l'espace établissement : fond et couleurs du
 * thème organisateur (clair, avec bulles), en-tête transparent avec retour, pas de barre du bas (navigation par
 * l'Accueil et le bouton retour), donc pas de marge réservée en bas.
 */
import type { ReactNode } from 'react';
import type { Href } from 'expo-router';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';

export const VENUE_HOME = '/(tabs)/compte/professionnel/etablissement';

export function VenueShell({
  children,
  back = VENUE_HOME,
  keyboard,
  onBackPress,
}: {
  children: ReactNode;
  back?: string;
  keyboard?: boolean;
  onBackPress?: () => boolean;
}) {
  return (
    <MobileShell
      scroll={false}
      keyboard={keyboard}
      style={{ paddingBottom: 0 }}
      header={
        <ScreenHeader
          back={back as Href}
          onBackPress={onBackPress}
          transparent
          brand
          right={<LeaveVenueSpacesButton />}
        />
      }
    >
      {children}
    </MobileShell>
  );
}
