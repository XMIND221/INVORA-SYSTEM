import { Redirect } from 'expo-router';

/**
 * Administration web : hébergée à part (EXPO_PUBLIC_APP_URL, Vite /admin).
 * Administration du compte : super admin dans l’application, route compte/super-admin.
 * Le pont navigateur n’ouvre plus l’admin hors de l’app.
 */
export default function AdminEntryScreen() {
  return <Redirect href="/(tabs)/compte/super-admin" />;
}
