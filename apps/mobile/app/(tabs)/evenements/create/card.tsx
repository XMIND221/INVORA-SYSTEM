import { Redirect } from 'expo-router';

/** @deprecated L'étape Signature kit a été retirée — modèle fixé par sous-catégorie. */
export default function CreateCardRedirect() {
  return <Redirect href="/(tabs)/evenements/create/photo" />;
}
