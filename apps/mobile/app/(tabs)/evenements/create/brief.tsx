import { Redirect } from 'expo-router';
import { INVORA_V1_CREATE_ROUTE } from '@/lib/invora-v1';

/** Ancien parcours création rapide — renvoie à l’atelier. */
export default function BriefCreateRedirect() {
  return <Redirect href={INVORA_V1_CREATE_ROUTE as never} />;
}
