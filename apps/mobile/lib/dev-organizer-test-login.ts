/** Connexion organisateur de recette — uniquement en Expo Go / __DEV__. */

export function getDevOrganizerTestLogin(): { email: string; password: string } | null {
  if (typeof __DEV__ === 'undefined' || !__DEV__) return null;
  const email =
    process.env.EXPO_PUBLIC_TEST_ORGANIZER_EMAIL?.trim() || 'organisateur@invora.test';
  const password = process.env.EXPO_PUBLIC_TEST_ORGANIZER_PASSWORD?.trim() || 'InvoraTest2026!';
  if (!email || !password) return null;
  return { email, password };
}
