import Constants from 'expo-constants';

/**
 * Pas de fallback silencieux vers 'test' (débit 100–150 F).
 * Env absente = unset : l’UI bloque l’achat, elle ne plante plus.
 */
export type PaytechEnv = 'prod' | 'test' | 'unset';

export function readPaytechEnv(): PaytechEnv {
  const extra = Constants.expoConfig?.extra as Record<string, string> | undefined;
  const raw = (
    extra?.EXPO_PUBLIC_BICTORYS_ENV ??
    process.env.EXPO_PUBLIC_BICTORYS_ENV ??
    ''
  ).trim();
  if (raw === 'prod' || raw === 'test') return raw;
  return 'unset';
}

export function isPaytechConfigured(): boolean {
  return readPaytechEnv() !== 'unset';
}

export function isPaytechTestMode(): boolean {
  return readPaytechEnv() === 'test';
}
