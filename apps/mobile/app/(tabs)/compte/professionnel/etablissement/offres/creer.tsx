import { Redirect, type Href } from 'expo-router';

/** Redirige vers le flux unifié — un ou plusieurs accès, multi-sélection catalogue. */
export default function ProfessionnelOffreCreerScreen() {
  return (
    <Redirect href={'/(tabs)/compte/professionnel/etablissement/offres/lot' as Href} />
  );
}
