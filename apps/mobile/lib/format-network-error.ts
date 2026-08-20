import { env } from '@/lib/env';
import { isLocalDevUrl } from '@/lib/resolve-dev-host-url';

const NETWORK_PATTERNS = [
  /network request failed/i,
  /network request timed out/i,
  /fetch failed/i,
  /failed to fetch/i,
];

export function formatNetworkError(message: string): string {
  if (!NETWORK_PATTERNS.some((re) => re.test(message))) return message;

  const target = env.supabaseUrl || 'Supabase';
  if (isLocalDevUrl(env.supabaseUrl)) {
    return `Impossible de joindre Supabase local (${target}). Sur le PC : démarrez Docker Desktop, puis npm run supabase:local:start. Même Wi‑Fi que l'iPhone.`;
  }

  return `Impossible de joindre Supabase (${target}). Vérifiez votre connexion internet.`;
}
