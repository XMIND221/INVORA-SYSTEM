/**
 * Bloque les Edge Functions dev-only en production.
 *
 * SECURITY FIX (Phase 1B, critique #5) : l'ancienne logique était fail-open
 * — si SUPABASE_ENV/DISABLE_LEGACY_FUNCTIONS étaient absentes ou mal
 * orthographiées (oubli de configuration sur le projet Supabase Cloud), les
 * fonctions legacy (payment-simulate-confirm, validate-scan,
 * process-ticket-purchase) restaient ACTIVES par défaut. Comportement
 * inversé en fail-closed : désactivées par défaut dans tous les cas,
 * actives UNIQUEMENT si SUPABASE_ENV vaut explicitement 'development' ET
 * DISABLE_LEGACY_FUNCTIONS vaut explicitement 'false' (les deux doivent
 * être positionnées sans ambiguïté).
 */
export function legacyFunctionDisabled(): boolean {
  const supabaseEnv = Deno.env.get('SUPABASE_ENV')?.trim();
  const disableFlag = Deno.env.get('DISABLE_LEGACY_FUNCTIONS')?.trim();

  const explicitlyEnabledForDev = supabaseEnv === 'development' && disableFlag === 'false';

  return !explicitlyEnabledForDev;
}

export function legacyDisabledResponse(corsHeaders: Record<string, string>): Response {
  return new Response(
    JSON.stringify({
      error: 'disabled',
      message: 'This endpoint is disabled in production. Use the supported API instead.',
    }),
    {
      status: 410,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    },
  );
}
