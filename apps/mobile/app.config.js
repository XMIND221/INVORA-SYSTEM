const fs = require('fs');
const path = require('path');

const mobileDir = __dirname;

function loadMobileEnv() {
  const envPath = path.join(mobileDir, '.env');
  const out = {};
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return out;
}

// Les variables EAS (process.env) passent AVANT le .env local : un build de production
// ne doit jamais embarquer une adresse de réseau local (ex. http://192.168.x.x).
const mobileEnv = loadMobileEnv();

/** @type {import('expo/config').ExpoConfig} */
module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    EXPO_PUBLIC_SUPABASE_URL:
      process.env.EXPO_PUBLIC_SUPABASE_URL || mobileEnv.EXPO_PUBLIC_SUPABASE_URL || '',
    EXPO_PUBLIC_SUPABASE_ANON_KEY:
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || mobileEnv.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
    // Empty outside explicit config — lib/env.ts may use localhost only in __DEV__.
    EXPO_PUBLIC_APP_URL:
      process.env.EXPO_PUBLIC_APP_URL || mobileEnv.EXPO_PUBLIC_APP_URL || '',
    EXPO_PUBLIC_PUBLIC_CLAIM_URL:
      process.env.EXPO_PUBLIC_PUBLIC_CLAIM_URL || mobileEnv.EXPO_PUBLIC_PUBLIC_CLAIM_URL || '',
    // SECURITY FIX (Phase 1B, critique #9) : plus de fallback silencieux à
    // 'test' ici — apps/mobile/lib/paytech-env.ts lève désormais une erreur
    // explicite si la valeur n'est pas strictement 'test' ou 'prod'.
    EXPO_PUBLIC_PAYTECH_ENV:
      process.env.EXPO_PUBLIC_PAYTECH_ENV || mobileEnv.EXPO_PUBLIC_PAYTECH_ENV || '',
    // Prestataire de paiement des crédits / factures : Bictorys ('test' = bac à sable, 'prod' = réel).
    EXPO_PUBLIC_BICTORYS_ENV:
      process.env.EXPO_PUBLIC_BICTORYS_ENV ||
      mobileEnv.EXPO_PUBLIC_BICTORYS_ENV ||
      process.env.EXPO_PUBLIC_PAYTECH_ENV ||
      mobileEnv.EXPO_PUBLIC_PAYTECH_ENV ||
      '',
    EXPO_PUBLIC_WHATSAPP_CLOUD:
      process.env.EXPO_PUBLIC_WHATSAPP_CLOUD || mobileEnv.EXPO_PUBLIC_WHATSAPP_CLOUD || '',
    EXPO_PUBLIC_SENTRY_DSN:
      process.env.EXPO_PUBLIC_SENTRY_DSN || mobileEnv.EXPO_PUBLIC_SENTRY_DSN || '',
    EXPO_PUBLIC_IOS_STORE_URL:
      process.env.EXPO_PUBLIC_IOS_STORE_URL || mobileEnv.EXPO_PUBLIC_IOS_STORE_URL || '',
    EXPO_PUBLIC_ANDROID_STORE_URL:
      process.env.EXPO_PUBLIC_ANDROID_STORE_URL || mobileEnv.EXPO_PUBLIC_ANDROID_STORE_URL || '',
  },
});
