import { Redirect, useLocalSearchParams } from 'expo-router';

/** Ancien aperçu création rapide — le hub de l’événement suffit. */
export default function BriefApercuRedirect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const eventId = typeof id === 'string' ? id : '';
  return <Redirect href={`/(tabs)/evenements/${eventId}` as never} />;
}
