import Constants from 'expo-constants';
import { Platform } from 'react-native';

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost', '0.0.0.0']);

/** IP du PC dev (Expo Go) — permet au téléphone d'atteindre Supabase local. */
export function getDevMachineHost(): string | null {
  const expoGo = Constants.expoGoConfig as { debuggerHost?: string } | undefined;
  if (expoGo?.debuggerHost?.trim()) {
    return expoGo.debuggerHost.split(':')[0]?.trim() ?? null;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri?.trim()) {
    return hostUri.split(':')[0]?.trim() ?? null;
  }

  const legacy = Constants.manifest2 as
    | { extra?: { expoClient?: { hostUri?: string } } }
    | null
    | undefined;
  const clientUri = legacy?.extra?.expoClient?.hostUri;
  if (clientUri?.trim()) {
    return clientUri.split(':')[0]?.trim() ?? null;
  }

  return null;
}

/** Remplace localhost/127.0.0.1 par l'IP LAN du PC en dev natif (iPhone/Android physiques). */
export function resolveDevHostUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed || Platform.OS === 'web') return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (!LOCAL_HOSTS.has(parsed.hostname)) return trimmed;

    const devHost = getDevMachineHost();
    if (!devHost || LOCAL_HOSTS.has(devHost)) return trimmed;

    parsed.hostname = devHost;
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return trimmed;
  }
}

export function isLocalDevUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    if (LOCAL_HOSTS.has(parsed.hostname)) return true;
    // Supabase CLI local API (LAN ou localhost)
    return parsed.port === '54321';
  } catch {
    return false;
  }
}
