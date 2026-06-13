import { Redirect, useLocalSearchParams } from 'expo-router';

/** Legacy route — badges fusionnés dans Équipe */
export default function ExperienceBadgesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = String(id ?? '');
  return <Redirect href={`/(tabs)/evenements/${eventId}/equipe` as never} />;
}
