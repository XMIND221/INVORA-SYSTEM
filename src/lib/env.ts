import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
  // SECURITY FIX (Phase 1B, critique #7) : le .default('development')
  // précédent faisait démarrer l'app silencieusement en mode développement
  // si la variable était absente ou mal orthographiée côté hébergeur,
  // désactivant de fait le garde-fou anti-mock paiement ci-dessous. La
  // variable est désormais obligatoire — son absence arrête l'app avec une
  // erreur explicite plutôt qu'un fallback silencieux.
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']),
  VITE_APP_URL: z.string().url(),
  VITE_ENABLE_REALTIME: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
  VITE_PAYMENTS_MOCK: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
});

export type AppEnv = z.infer<typeof envSchema>;

function parseEnv(): AppEnv {
  const result = envSchema.safeParse(import.meta.env);
  if (!result.success) {
    const formatted = result.error.flatten().fieldErrors;
    throw new Error(
      `Invalid environment configuration: ${JSON.stringify(formatted, null, 2)}`,
    );
  }
  const parsed = result.data;
  if (parsed.VITE_APP_ENV === 'production' && parsed.VITE_PAYMENTS_MOCK) {
    throw new Error('VITE_PAYMENTS_MOCK must not be true in production');
  }
  return parsed;
}

export const env = parseEnv();
