const NETWORK_PATTERNS = [
  /network request failed/i,
  /network request timed out/i,
  /fetch failed/i,
  /failed to fetch/i,
];

function networkTarget(): { target: string; local: boolean } {
  try {
    // Lazy: les mappers auth (Node tests) ne doivent pas charger Expo Constants.
    const { env } = require('@/lib/env') as typeof import('@/lib/env');
    const { isLocalDevUrl } = require('@/lib/resolve-dev-host-url') as typeof import('@/lib/resolve-dev-host-url');
    return { target: env.supabaseUrl || 'Supabase', local: isLocalDevUrl(env.supabaseUrl) };
  } catch {
    const raw = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
    let local = false;
    try {
      const host = new URL(raw).hostname;
      local = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
    } catch {
      local = false;
    }
    return { target: raw || 'Supabase', local };
  }
}

export function formatNetworkError(message: string): string {
  if (!NETWORK_PATTERNS.some((re) => re.test(message))) return message;

  const { target, local } = networkTarget();
  if (local) {
    return `Impossible de joindre Supabase local (${target}). Sur le PC : démarrez Docker Desktop, puis npm run supabase:local:start. Même Wi‑Fi que l'iPhone.`;
  }

  void target;
  return 'Impossible de joindre le service. Vérifiez votre connexion internet.';
}
