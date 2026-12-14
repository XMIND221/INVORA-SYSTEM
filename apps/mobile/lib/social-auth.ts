import * as AppleAuthentication from 'expo-apple-authentication';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export type SocialAuthResult = { ok: true } | { ok: false; cancelled?: boolean; error?: string };

/** Google sur iPhone, Android et l’aperçu web. Apple reste réservé à l’iPhone. */
export const socialAuthAvailable =
  Platform.OS === 'ios' || Platform.OS === 'android' || Platform.OS === 'web';

/** « Se connecter avec Apple » : iPhone uniquement (exigé par Apple dès qu’il y a Google). */
export async function appleSignInAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}

function readParams(url: string): Record<string, string> {
  const out: Record<string, string> = {};
  const parts = [url.split('?')[1]?.split('#')[0] ?? '', url.split('#')[1] ?? ''];
  for (const part of parts) {
    for (const pair of part.split('&')) {
      const [k, v] = pair.split('=');
      if (k) out[decodeURIComponent(k)] = decodeURIComponent(v ?? '');
    }
  }
  return out;
}

const GOOGLE_LIST_OFF =
  'Les adresses Google ne s’affichent pas encore : le compte Google d’INVORA n’est pas relié.';

/**
 * Adresse de retour après le choix du compte Google.
 * Expo Go donne `exp://IP:PORT/--/auth/callback`. Si cette adresse n’est pas
 * autorisée chez Supabase, le navigateur reste sur le site public et le code
 * n’est jamais envoyé.
 * `exp:///` (trois barres) est refusé : on le ramène à `exp://`.
 */
function googleRedirectTo(): string {
  if (Platform.OS === 'web') {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (origin) return `${origin.replace(/\/$/, '')}/auth/callback`;
    return 'http://localhost:8099/auth/callback';
  }
  // Expo Go sur iPhone : l'adresse contient l'IP de l'ordinateur (exp://192.168…),
  // que Supabase refuse toujours → retour sur invoravenue.com et aucun code.
  // On donne une adresse exp:// sans IP : la fenêtre Google d'iOS rend la main dès
  // qu'elle voit « exp:// », quel que soit le reste.
  if (Platform.OS === 'ios' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return 'exp://invora.app/--/auth/callback';
  }
  return Linking.createURL('auth/callback')
    .replace(/^exp:\/\/\//, 'exp://')
    .replace(/^exps:\/\/\//, 'exps://')
    .replace(/\/$/, '');
}

function emailFromJwt(token: string): string {
  try {
    const part = token.split('.')[1] ?? '';
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    if (typeof atob !== 'function') return '';
    const data = JSON.parse(atob(padded)) as { email?: string };
    return String(data.email ?? '').trim().toLowerCase();
  } catch {
    return '';
  }
}

function emailFromAuthUser(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
  identities?: { identity_data?: Record<string, unknown> }[] | null;
} | null | undefined): string {
  const direct = user?.email?.trim().toLowerCase() ?? '';
  if (direct.includes('@')) return direct;
  const meta = String(user?.user_metadata?.email ?? '').trim().toLowerCase();
  if (meta.includes('@')) return meta;
  for (const identity of user?.identities ?? []) {
    const value = String(identity.identity_data?.email ?? '').trim().toLowerCase();
    if (value.includes('@')) return value;
  }
  return '';
}

/** L’adresse Google n’ouvre la liste que si le fournisseur est activé. Sinon la page reste blanche. */
async function googleAccountListReady(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'manual' });
    if (res.type === 'opaqueredirect' || res.status === 302 || res.status === 303) return true;
    const body = (await res.text()).toLowerCase();
    if (body.includes('not enabled') || body.includes('unsupported provider')) return false;
    return true;
  } catch {
    return true;
  }
}

function googleListError(message: string): string {
  const raw = message.toLowerCase();
  if (raw.includes('not enabled') || raw.includes('unsupported provider')) return GOOGLE_LIST_OFF;
  return 'La liste Google ne s’est pas ouverte.';
}

/**
 * Ouvre la liste des adresses Google déjà présentes sur le téléphone.
 * On ne garde pas la session Google : le code part ensuite dans la boîte choisie.
 * Sur le navigateur, la page part vers Google puis revient ici. Une fenêtre
 * séparée restait ouverte sur le site public, et le code ne partait pas.
 */
export async function chooseGoogleAccountEmail(): Promise<
  { ok: true; email: string } | { ok: false; error?: string }
> {
  const redirectTo = googleRedirectTo();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: Platform.OS !== 'web',
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error || !data?.url) return { ok: false, error: googleListError(error?.message ?? '') };

  if (Platform.OS === 'web') return { ok: false };

  if (!(await googleAccountListReady(data.url))) {
    return { ok: false, error: GOOGLE_LIST_OFF };
  }

  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type === 'cancel' || res.type === 'dismiss') return { ok: false };
  if (res.type !== 'success') return { ok: false, error: 'La liste Google ne s’est pas ouverte.' };
  return emailFromGoogleCallback(res.url);
}

const handledGoogleReturns = new Set<string>();

/** Lit l’adresse au retour Google, puis oublie la session. Le code part ensuite. */
export async function emailFromGoogleCallback(url: string): Promise<
  { ok: true; email: string } | { ok: false; error?: string }
> {
  const params = readParams(url);
  if (params.error) return { ok: false, error: 'Choix Google annulé.' };

  const marker = (params.code || params.access_token || '').slice(0, 32);
  if (marker && handledGoogleReturns.has(marker)) return { ok: false };
  if (marker) handledGoogleReturns.add(marker);

  let email = '';
  if (params.code) {
    const { data: exchanged, error: exErr } = await supabase.auth.exchangeCodeForSession(params.code);
    if (exErr) return { ok: false, error: 'Impossible de lire l’adresse Google choisie.' };
    email = emailFromAuthUser(exchanged.user);
  } else if (params.access_token) {
    email = emailFromJwt(params.access_token);
    if (!email.includes('@') && params.refresh_token) {
      const { data: sessionData, error: setErr } = await supabase.auth.setSession({
        access_token: params.access_token,
        refresh_token: params.refresh_token,
      });
      if (setErr) return { ok: false, error: 'Impossible de lire l’adresse Google choisie.' };
      email = emailFromAuthUser(sessionData.user);
    }
  } else {
    return { ok: false, error: 'Impossible de lire l’adresse Google choisie.' };
  }

  if (!email.includes('@')) {
    const { data: userData } = await supabase.auth.getUser();
    email = emailFromAuthUser(userData.user);
  }
  await supabase.auth.signOut();
  if (!email.includes('@')) {
    return { ok: false, error: 'Google n’a pas indiqué d’adresse. Le code n’a pas été envoyé.' };
  }
  return { ok: true, email };
}

/** Google : page de connexion Google dans un navigateur sécurisé, puis retour dans l’app. */
export async function signInWithGoogle(): Promise<SocialAuthResult> {
  const redirectTo = googleRedirectTo();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
  });
  if (error || !data?.url) {
    const raw = (error?.message ?? '').toLowerCase();
    const message = raw.includes('not enabled') || raw.includes('unsupported provider')
      ? 'La connexion Google n’est pas encore activée sur le compte INVORA.'
      : 'La connexion Google est indisponible pour le moment.';
    return { ok: false, error: message };
  }

  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type === 'cancel' || res.type === 'dismiss') return { ok: false, cancelled: true };
  if (res.type !== 'success') return { ok: false, error: 'La connexion Google ne s’est pas ouverte.' };

  const params = readParams(res.url);
  if (params.error) return { ok: false, error: 'Connexion Google refusée.' };
  if (params.code) {
    const { error: exErr } = await supabase.auth.exchangeCodeForSession(params.code);
    return exErr ? { ok: false, error: 'Connexion Google impossible.' } : { ok: true };
  }
  if (params.access_token && params.refresh_token) {
    const { error: setErr } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    return setErr ? { ok: false, error: 'Connexion Google impossible.' } : { ok: true };
  }
  return { ok: false, error: 'Connexion Google impossible.' };
}

/** Apple : fenêtre native « Se connecter avec Apple ». */
export async function signInWithApple(): Promise<SocialAuthResult> {
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,
    });
  } catch (e) {
    const code = (e as { code?: string })?.code;
    if (code === 'ERR_REQUEST_CANCELED') return { ok: false, cancelled: true };
    return { ok: false, error: 'La connexion Apple est indisponible pour le moment.' };
  }
  if (!credential.identityToken) return { ok: false, error: 'Connexion Apple impossible.' };

  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce: rawNonce,
  });
  if (error) return { ok: false, error: 'Connexion Apple impossible.' };

  // Apple ne donne le nom qu’à la toute première connexion : on le garde.
  const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ').trim();
  if (fullName) await supabase.auth.updateUser({ data: { full_name: fullName } });
  return { ok: true };
}
