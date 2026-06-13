import Constants from 'expo-constants';

function read(key: string): string {
  const fromProcess = process.env[key];
  if (fromProcess) return fromProcess;
  const extra = Constants.expoConfig?.extra as Record<string, string> | undefined;
  return extra?.[key] ?? '';
}

export const env = {
  supabaseUrl: read('EXPO_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: read('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
  appUrl: read('EXPO_PUBLIC_APP_URL') || 'https://invora.app',
};

export function assertEnv(): void {
  const missing = !env.supabaseUrl || !env.supabaseAnonKey;
  const placeholder =
    env.supabaseAnonKey.includes('your-publishable') ||
    env.supabaseAnonKey.includes('your-anon');
  if (missing || placeholder) {
    console.warn(
      '[INVORA Mobile] Supabase: lancez a la racine: npm run mobile:sync-env (apres .env Web)',
    );
  }
}
