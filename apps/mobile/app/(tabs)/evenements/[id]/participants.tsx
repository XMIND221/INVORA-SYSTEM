import { useLocalSearchParams, Redirect } from 'expo-router';

/** Legacy route — redirige vers le hub canonique INVITER/VENDRE. */
export default function ExperienceParticipantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = String(id ?? '');

  return <Redirect href={`/(tabs)/evenements/${eventId}/statistiques` as never} />;
}
