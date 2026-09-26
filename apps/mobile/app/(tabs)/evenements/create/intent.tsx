import { Redirect } from 'expo-router';
import { INVORA_V1 } from '@/lib/invora-v1';
import { CreateIntentScreen } from '@/screens/invora/create';

export default function CreateIntentRoute() {
  if (INVORA_V1.inviterOnly) {
    return <Redirect href="/(tabs)/evenements/create/category" />;
  }
  return <CreateIntentScreen />;
}
