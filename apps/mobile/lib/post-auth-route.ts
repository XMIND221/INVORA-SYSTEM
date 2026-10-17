import AsyncStorage from '@react-native-async-storage/async-storage';
import { INVORA_V1_CREATE_ROUTE } from '@/lib/invora-v1';

const KEY = 'invora_post_auth_route';

export type PostAuthParams = {
  intent?: string;
  role?: string;
  redirect?: string;
};

/** Chemins internes Expo uniquement — jamais http(s), //host, ou javascript:. */
export function isInternalAppRoute(raw: string | null | undefined): boolean {
  if (!raw) return false;
  let path = raw.trim();
  try {
    path = decodeURIComponent(path);
  } catch {
    /* déjà décodé */
  }
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return false;
  if (/[\u0000-\u001f]/.test(path)) return false;
  return path.length <= 512;
}

export function resolvePostAuthRoute(params: PostAuthParams & { defaultHome?: string }): string {
  const { intent, role, redirect, defaultHome = '/(tabs)/accueil' } = params;
  if (redirect && isInternalAppRoute(redirect)) {
    try {
      return decodeURIComponent(redirect);
    } catch {
      return redirect;
    }
  }
  if (intent === 'brief' || intent === 'create' || intent === 'atelier') return INVORA_V1_CREATE_ROUTE;
  if (intent === 'scanner') return '/(tabs)/scanner';
  if (intent === 'collaborate' && redirect) {
    try {
      return decodeURIComponent(redirect);
    } catch {
      return redirect;
    }
  }
  if (intent === 'referral') return '/(tabs)/compte/credits';
  if (intent === 'parrainage') return '/(tabs)/compte/parrainage';
  if (intent === 'partner' || role === 'partenaire') return '/(tabs)/compte/parrainage';
  return defaultHome;
}

export async function savePostAuthParams(params: PostAuthParams): Promise<void> {
  if (!params.intent && !params.role && !params.redirect) return;
  await AsyncStorage.setItem(KEY, JSON.stringify(params));
}

export async function consumePostAuthRoute(defaultHome: string): Promise<string> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    await AsyncStorage.removeItem(KEY);
    if (!raw) return defaultHome;
    const params = JSON.parse(raw) as PostAuthParams;
    return resolvePostAuthRoute({ ...params, defaultHome });
  } catch {
    return defaultHome;
  }
}
