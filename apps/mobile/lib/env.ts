import { Platform } from 'react-native';
import { getDevMachineHost, isLocalDevUrl, resolveDevHostUrl } from '@/lib/resolve-dev-host-url';

function readExpoExtra(key: string): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Constants = require('expo-constants').default as {
      expoConfig?: { extra?: Record<string, string> };
    };
    return Constants.expoConfig?.extra?.[key] ?? '';
  } catch {
    return '';
  }
}

export function readEnvValue(key: string): string {
  const fromProcess = process.env[key];
  if (fromProcess) return fromProcess;
  return readExpoExtra(key);
}

const rawSupabaseUrl = readEnvValue('EXPO_PUBLIC_SUPABASE_URL');
const rawAppUrlConfigured = readEnvValue('EXPO_PUBLIC_APP_URL').trim();

/** Dev-only fallback — never used as silent default in production builds. */
const DEV_APP_URL_FALLBACK = 'http://localhost:8080';

function resolveRawAppUrl(): string {
  if (rawAppUrlConfigured) return rawAppUrlConfigured;
  if (typeof __DEV__ !== 'undefined' && __DEV__) return DEV_APP_URL_FALLBACK;
  return '';
}

const rawAppUrl = resolveRawAppUrl();

export const env = {
  supabaseUrl: resolveDevHostUrl(rawSupabaseUrl),
  supabaseAnonKey: readEnvValue('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
  /**
   * Public web base (Admin Vite / claim host). Empty outside DEV if unset —
   * callers must not invent localhost or invora.app.
   */
  appUrl: rawAppUrl ? resolveDevHostUrl(rawAppUrl) : '',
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
    return;
  }

  if (!(typeof __DEV__ !== 'undefined' && __DEV__) && !rawAppUrlConfigured) {
    console.warn(
      '[INVORA Mobile] EXPO_PUBLIC_APP_URL manquant — liens Admin/partage désactivés jusqu’à configuration HTTPS.',
    );
  } else if (
    !(typeof __DEV__ !== 'undefined' && __DEV__) &&
    rawAppUrlConfigured &&
    isLocalDevUrl(rawAppUrlConfigured)
  ) {
    console.warn(
      '[INVORA Mobile] EXPO_PUBLIC_APP_URL pointe vers localhost hors DEV — incorrect pour un build utilisateur.',
    );
  }

  if (Platform.OS !== 'web' && isLocalDevUrl(rawSupabaseUrl)) {
    const devHost = getDevMachineHost();
    if (devHost && env.supabaseUrl !== rawSupabaseUrl) {
      console.info(`[INVORA Mobile] Supabase local → ${env.supabaseUrl} (PC ${devHost})`);
    } else if (!devHost) {
      console.warn(
        '[INVORA Mobile] Supabase sur localhost — iPhone physique ne peut pas joindre le PC. Utilisez npm run mobile:lan ou le cloud Supabase.',
      );
    }
  } else if (env.supabaseUrl) {
    console.info(`[INVORA Mobile] Supabase cloud → ${env.supabaseUrl}`);
  }
}
