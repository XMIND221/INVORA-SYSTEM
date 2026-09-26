import AsyncStorage from '@react-native-async-storage/async-storage';
import { INVORA_V1_CREATE_ROUTE } from '@/lib/invora-v1';

const KEY = 'invora_post_auth_route';

export type PostAuthParams = {
  intent?: string;
  role?: string;
  redirect?: string;
};

export function resolvePostAuthRoute(params: PostAuthParams & { defaultHome?: string }): string {
  const { intent, role, redirect, defaultHome = '/(tabs)/accueil' } = params;
  if (redirect) {
    try {
      return decodeURIComponent(redirect);
    } catch {
      return redirect;
    }
  }
  if (intent === 'create') return INVORA_V1_CREATE_ROUTE;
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
