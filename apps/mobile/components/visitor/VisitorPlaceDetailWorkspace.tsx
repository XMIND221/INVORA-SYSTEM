import { Redirect } from 'expo-router';

/**
 * Ancien catalogue fictif — les lieux publiés sont sous /explorer/etablissement/[eventId].
 */
export function VisitorPlaceDetailWorkspace() {
  return <Redirect href="/(tabs)/explorer" />;
}
