import { useRef } from 'react';
import { VenueShell } from '@/components/professional/venue/VenueShell';
import {
  VenueSocialAtelierWorkspace,
  type VenueSocialAtelierHandle,
} from '@/components/professional/VenueSocialAtelierWorkspace';

/** Cartes sociales de la vitrine — retour : étape précédente, puis Accueil. */
export default function Screen() {
  const atelierRef = useRef<VenueSocialAtelierHandle>(null);
  return (
    <VenueShell onBackPress={() => atelierRef.current?.handleBack() === true}>
      <VenueSocialAtelierWorkspace ref={atelierRef} />
    </VenueShell>
  );
}
