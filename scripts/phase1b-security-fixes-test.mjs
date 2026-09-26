// Phase 1B — vérifications statiques des correctifs de sécurité critiques.
// Même méthode que scripts/phase-claim-security-test.mjs : lecture des
// fichiers réels et assertions sur leur contenu (pas d'exécution contre une
// base Supabase live — aucune migration n'a été appliquée par ce script).
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

let passed = 0;
let failed = 0;

function check(label, fn) {
  try {
    fn();
    console.log(`OK   - ${label}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL - ${label}`);
    console.error(`       ${err.message}`);
    failed += 1;
  }
}

// ── 1. Remboursement par un tiers doit être impossible ─────────────────────
check('create_payment_refund exige propriétaire/organisateur/admin', () => {
  const sql = read('supabase/migrations/20250807000002_security_fix_payment_refund_authorization.sql');
  assert.ok(sql.includes('forbidden_refund_not_owner_organizer_or_admin'), 'message d\'erreur explicite requis');
  assert.ok(sql.includes("has_event_role(v_event_id, ARRAY['owner', 'organizer'])"), 'contrôle organisateur requis');
  assert.ok(sql.includes("user_has_permission('admin.global')"), 'contrôle admin requis');
  assert.ok(!sql.includes('p_requested_by, \'pending\''), 'p_requested_by ne doit plus être inséré tel quel (falsifiable)');
  assert.ok(sql.includes('v_caller, \'pending\''), 'requested_by doit provenir de auth.uid() (v_caller), pas d\'un paramètre client');
});

// ── 2. Élévation de privilège admin bloquée ─────────────────────────────────
check("is_super_admin() ne force plus 'admin' en dur", () => {
  const sql = read('supabase/migrations/20250807000001_security_fix_admin_privilege_escalation.sql');
  const fn = sql.split('CREATE OR REPLACE FUNCTION public.is_super_admin')[1]?.split('$$;')[0] ?? '';
  assert.ok(!fn.includes("'admin'::public.user_role"), "is_super_admin ne doit plus passer p_role='admin' en dur");
  assert.ok(fn.includes("user_has_permission('admin.global', p_user_id)"), 'doit déléguer sans forcer le rôle');
});

check('user_has_permission : contrôle "tiers" basé sur le vrai rôle stocké', () => {
  const sql = read('supabase/migrations/20250807000001_security_fix_admin_privilege_escalation.sql');
  const fn = sql.split('CREATE OR REPLACE FUNCTION public.user_has_permission')[1]?.split('\n$$;')[0] ?? '';
  assert.ok(
    fn.includes("public.current_user_role() <> 'admin'::public.user_role"),
    'le contrôle récursif doit lire current_user_role(), pas un p_role forcé',
  );
  assert.ok(!fn.includes("auth.uid(), 'admin'::public.user_role)"), 'plus d\'appel récursif avec p_role admin forcé');
});

check('handle_new_user / ensure_auth_profile refusent le rôle admin fourni par le client', () => {
  const sql = read('supabase/migrations/20250807000001_security_fix_admin_privilege_escalation.sql');
  assert.ok(sql.includes("v_requested_role = 'admin'"), 'handle_new_user doit filtrer le rôle admin');
  assert.ok(sql.includes("WHEN (u.raw_user_meta_data ->> 'primary_role') = 'admin'"), 'ensure_auth_profile doit filtrer primary_role admin');
  assert.ok(sql.includes("WHEN (u.raw_user_meta_data ->> 'active_role') = 'admin'"), 'ensure_auth_profile doit filtrer active_role admin');
});

check('profiles : trigger anti auto-élévation de rôle présent', () => {
  const sql = read('supabase/migrations/20250807000001_security_fix_admin_privilege_escalation.sql');
  assert.ok(sql.includes('prevent_direct_role_self_elevation'), 'fonction de garde requise');
  assert.ok(sql.includes("current_user IN ('authenticated', 'anon')"), 'doit distinguer client direct vs SECURITY DEFINER');
  assert.ok(sql.includes('BEFORE UPDATE OF primary_role, active_role ON public.profiles'), 'trigger doit cibler les colonnes de rôle');
});

// ── 3. Accès anonyme / vol de pass impossible ───────────────────────────────
for (const fn of ['cancel_pass', 'revoke_pass', 'upgrade_pass', 'transfer_pass', 'get_pass_history']) {
  check(`${fn} exige has_event_role ou admin.global`, () => {
    const sql = read('supabase/migrations/20250807000003_security_fix_universal_pass_authorization.sql');
    const body = sql.split(`CREATE OR REPLACE FUNCTION public.${fn}`)[1]?.split('\n$$;')[0] ?? '';
    assert.ok(body.length > 0, `définition de ${fn} introuvable`);
    assert.ok(body.includes("has_event_role(v_event_id, ARRAY['owner', 'organizer'"), `${fn} doit vérifier has_event_role`);
    assert.ok(body.includes("user_has_permission('admin.global')"), `${fn} doit autoriser l'admin plateforme`);
    assert.ok(body.includes("RAISE EXCEPTION 'Forbidden'"), `${fn} doit renvoyer une erreur explicite si non autorisé`);
  });
}

// ── 4. JWT invalide / accès tiers refusé sur payment-create-session ────────
check('payment-create-session vérifie propriétaire quand user_id est renseigné', () => {
  const ts = read('supabase/functions/payment-create-session/index.ts');
  assert.ok(ts.includes('supabase.auth.getUser(token)'), 'doit vérifier le JWT via auth.getUser');
  assert.ok(ts.includes("userData.user.id !== attempt.user_id"), 'doit comparer l\'appelant au propriétaire réel');
  assert.ok(ts.includes('forbidden_not_payment_owner'), 'message d\'erreur explicite requis');
});

// ── 5. Fonctions legacy : erreur explicite si variables absentes ───────────
check('legacy-guard.ts est fail-closed par défaut', () => {
  const ts = read('supabase/functions/_shared/legacy-guard.ts');
  assert.ok(!ts.includes("=== 'production'") || ts.includes('explicitlyEnabledForDev'), 'logique doit être inversée (fail-closed)');
  assert.ok(ts.includes("supabaseEnv === 'development' && disableFlag === 'false'"), 'actif uniquement si les deux variables sont explicites');
  assert.ok(ts.includes('return !explicitlyEnabledForDev'), 'désactivé par défaut dans tous les autres cas');
});

check('process-ticket-purchase (legacy sans garde-fou) est maintenant protégée', () => {
  const ts = read('supabase/functions/process-ticket-purchase/index.ts');
  assert.ok(ts.includes('legacyFunctionDisabled'), 'doit importer/utiliser legacyFunctionDisabled');
  assert.ok(ts.includes('legacyDisabledResponse(corsHeaders)'), 'doit renvoyer une réponse explicite si désactivée');
});

// ── 6. Variables d'environnement : plus de fallback silencieux ─────────────
check("VITE_APP_ENV n'a plus de valeur par défaut silencieuse", () => {
  const ts = read('src/lib/env.ts');
  assert.ok(!ts.includes("VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default("), 'le .default() doit être retiré');
  assert.ok(ts.includes("VITE_APP_ENV: z.enum(['development', 'staging', 'production']),"), 'doit rester un enum strict obligatoire');
});

check('PAYTECH_ENV (Edge Functions) lève une erreur explicite si invalide/absente', () => {
  const ts = read('supabase/functions/_shared/credit-payments/paytech-provider.ts');
  assert.ok(ts.includes('function resolvePayTechEnv()'), 'fonction de résolution stricte requise');
  assert.ok(ts.includes("raw !== 'prod' && raw !== 'test'"), 'doit rejeter toute valeur hors test/prod');
  assert.ok(ts.includes('throw new Error'), 'doit lever une erreur explicite');
  assert.ok(!ts.includes("=== 'prod' ? 'prod' : 'test';"), "l'ancien fallback silencieux doit avoir disparu");
});

check('EXPO_PUBLIC_PAYTECH_ENV (mobile) n’a plus de fallback silencieux vers test', () => {
  const ts = read('apps/mobile/lib/paytech-env.ts');
  assert.ok(ts.includes("'unset'"), 'env absente ou invalide = unset');
  assert.ok(!ts.includes("?? 'test'"), 'pas de fallback test');
  const config = read('apps/mobile/app.config.js');
  assert.ok(
    !config.includes("process.env.EXPO_PUBLIC_PAYTECH_ENV ?? 'test'"),
    "app.config.js ne doit plus forcer 'test' par défaut",
  );
});

check('claim téléphone vide + freeze interne + admin STABLE (campagne QA)', () => {
  const sql = read('supabase/migrations/20261009000001_campaign_fraud_hardening.sql');
  assert.ok(sql.includes('IF v_norm IS NULL OR length(v_norm) < 8 THEN'), 'garde NULL phone');
  assert.ok(sql.includes('read_only_sql_transaction'), 'assert_permission ne casse plus les RPC STABLE');
  assert.ok(sql.includes('REVOKE EXECUTE ON FUNCTION public.freeze_finance_settlement'), 'freeze hors authenticated');
});

console.log('');
console.log(`Phase 1B security fixes — static tests: ${passed} OK, ${failed} FAILED`);
if (failed > 0) {
  process.exitCode = 1;
}
