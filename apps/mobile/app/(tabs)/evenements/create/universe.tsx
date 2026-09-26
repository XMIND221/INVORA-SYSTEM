import { Redirect } from 'expo-router';
import { INVORA_V1_CREATE_ROUTE } from '@/lib/invora-v1';

export default function CreateUniverseRedirect() {
  return <Redirect href={INVORA_V1_CREATE_ROUTE} />;
}
