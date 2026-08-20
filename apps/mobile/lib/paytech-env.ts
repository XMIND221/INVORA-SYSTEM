import Constants from 'expo-constants';

/**
 * SECURITY FIX (Phase 1B, critique #9) : l'ancienne logique retombait
 * silencieusement sur 'test' si la variable était absente/mal orthographiée
 * (à la fois ici et dans app.config.js, qui avait aussi un `?? 'test'`
 * supprimé pour ce correctif). Désormais seule une valeur strictement
 * 'test' ou 'prod' est acceptée ; toute autre valeur lève une erreur
 * explicite au lieu d'un fallback silencieux.
 */
function readPaytechEnv(): 'prod' | 'test' {
  const extra = Constants.expoConfig?.extra as Record<string, string> | undefined;
  const raw = (extra?.EXPO_PUBLIC_PAYTECH_ENV ?? process.env.EXPO_PUBLIC_PAYTECH_ENV ?? '').trim();
  if (raw !== 'prod' && raw !== 'test') {
    throw new Error(
      `Configuration invalide : EXPO_PUBLIC_PAYTECH_ENV doit valoir exactement 'test' ou 'prod' (valeur actuelle: ${JSON.stringify(raw || null)}). Aucun mode par défaut silencieux n'est autorisé.`,
    );
  }
  return raw;
}

export function isPaytechTestMode(): boolean {
  return readPaytechEnv() !== 'prod';
}
