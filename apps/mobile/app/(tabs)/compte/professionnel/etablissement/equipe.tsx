import type { Href } from 'expo-router';
import { Redirect } from 'expo-router';

/** Alias — le cockpit Terrain est unifié sur /scanner. */
export default function ProfessionnelEquipeScreen() {
  return <Redirect href={'/(tabs)/compte/professionnel/etablissement/scanner' as Href} />;
}
