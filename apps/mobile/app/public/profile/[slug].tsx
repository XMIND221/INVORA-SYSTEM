import { Redirect } from 'expo-router';

/** Person public profile is deferred — not in the product yet. */
export default function PublicProfileRoute() {
  return <Redirect href="/(tabs)/compte" />;
}
