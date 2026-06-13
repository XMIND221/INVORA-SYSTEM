import { Redirect } from 'expo-router';

/** Entrée wizard — étape 1 : modèle INVITER ou VENDRE */
export default function CreateEntryScreen() {
  return <Redirect href="/(tabs)/evenements/create/universe" />;
}
