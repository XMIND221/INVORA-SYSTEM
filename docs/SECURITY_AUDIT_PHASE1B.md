# Journal d'audit — Phase 1B : correction des failles critiques INVORA

Date : 2026-08-07
Portée : `supabase/`, `src/`, `apps/mobile/` — failles **critiques** uniquement (voir Phase 1 pour l'audit complet, y compris les failles moyennes/élevées non traitées ici par choix de portée).
Aucune migration n'a été appliquée à un projet Supabase (local ou distant) dans le cadre de ce travail — seuls des fichiers ont été créés/modifiés sur disque.

---

## 1. `supabase/migrations/20250807000001_security_fix_admin_privilege_escalation.sql` (nouveau)

**Ancienne logique :**
- `is_super_admin(p_user_id)` appelait `user_has_permission('admin.global', p_user_id, 'admin'::public.user_role)` — le 3ᵉ paramètre forçait `v_role := 'admin'` dans `user_has_permission`, court-circuitant `IF v_role = 'admin' THEN RETURN TRUE`, **quel que soit le rôle réel de l'appelant**.
- Le contrôle interne de `user_has_permission` ("l'appelant doit être admin pour consulter la permission d'un tiers") appelait récursivement `user_has_permission('admin.global', auth.uid(), 'admin'::public.user_role)` — même défaut, ce contrôle était donc lui aussi toujours vrai.
- `handle_new_user()` (trigger sur `auth.users`) et `ensure_auth_profile()` acceptaient `primary_role='admin'`/`active_role='admin'` fourni via `raw_user_meta_data`, sans filtrage.
- La policy RLS `profiles_update_own` (`FOR UPDATE USING (auth.uid() = id)`) n'avait pas de `WITH CHECK`, permettant un `UPDATE profiles SET primary_role='admin'` direct par le client.

**Nouvelle logique :**
- `is_super_admin()` ne passe plus de `p_role` — délègue entièrement à `user_has_permission('admin.global', p_user_id)`, qui résout le rôle réel via `current_user_role()`.
- Le contrôle interne de `user_has_permission` compare désormais `public.current_user_role() <> 'admin'::public.user_role` (lecture directe du rôle stocké), sans appel récursif ni paramètre forçable.
- `handle_new_user()`/`ensure_auth_profile()` rétrogradent explicitement toute demande de rôle `'admin'` vers `'participant'`/`'organisateur'`.
- Un trigger `prevent_direct_role_self_elevation` (BEFORE UPDATE OF primary_role, active_role) bloque tout changement de ces colonnes quand `current_user IN ('authenticated','anon')` — les fonctions `SECURITY DEFINER` légitimes (`switch_active_role`, `platform_admin_*`) ne sont pas affectées car elles s'exécutent avec `current_user` = propriétaire de la fonction.

**Impact sécurité :** ferme la voie d'élévation de privilège la plus critique du projet — sans ce correctif, tout compte pouvait obtenir un accès admin plateforme complet (suppression de comptes/événements, crédit illimité, lecture de tous les paiements).
**Niveau de risque avant correction :** critique.
**Tests effectués :** vérification statique (`scripts/phase1b-security-fixes-test.mjs`) + relecture manuelle du SQL final. Pas de test d'intégration contre une base réelle (aucun projet Supabase local actif au moment de l'audit).

---

## 2. `supabase/migrations/20250807000002_security_fix_payment_refund_authorization.sql` (nouveau)

**Ancienne logique :** `create_payment_refund(p_payment_id, ...)` ne vérifiait aucun lien entre l'appelant et le paiement — tout `authenticated` pouvait rembourser n'importe quel paiement `paid` du système. Le paramètre `p_requested_by UUID DEFAULT auth.uid()` était falsifiable (passé explicitement par l'appelant).

**Nouvelle logique :** résolution de `event_id`/`organizer_id` via `transactions → events`, puis exigence `organizer_id = auth.uid() OR has_event_role(event_id, ['owner','organizer']) OR user_has_permission('admin.global')` avant toute lecture/écriture sensible. `requested_by` est désormais toujours `auth.uid()` (le paramètre client est ignoré). Messages d'erreur explicites (`forbidden_refund_not_owner_organizer_or_admin`, `payment_not_found`, `payment_event_not_found`).

**Impact sécurité :** empêche un utilisateur quelconque de rembourser (donc d'invalider) le paiement d'un tiers, et empêche de falsifier l'auteur d'une demande de remboursement dans les logs d'audit.
**Niveau de risque avant correction :** critique.
**Tests effectués :** vérification statique du contenu SQL (présence du contrôle, absence de l'ancien pattern `p_requested_by, 'pending'`).

---

## 3. `supabase/migrations/20250807000003_security_fix_universal_pass_authorization.sql` (nouveau)

**Ancienne logique :** `cancel_pass`, `revoke_pass`, `upgrade_pass`, `transfer_pass`, `get_pass_history` vérifiaient uniquement `auth.uid() IS NOT NULL` — aucun contrôle de propriété de l'événement, contrairement à `issue_pass` qui vérifie correctement `has_event_role`.

**Nouvelle logique :** chaque fonction résout l'`event_id` réel du pass ciblé et exige `has_event_role(event_id, ['owner','organizer'])` (+ `['scanner','staff']` en lecture pour `get_pass_history`) OU `user_has_permission('admin.global')`, avec `RAISE EXCEPTION 'Forbidden'` explicite sinon.

**Impact sécurité :** empêche l'annulation, le blocage, la réassignation (vol) ou le changement de niveau d'accès d'un pass appartenant à un événement dont l'appelant n'est ni organisateur ni admin.
**Niveau de risque avant correction :** critique.
**Tests effectués :** vérification statique par fonction (5/5).

---

## 4. `supabase/functions/payment-create-session/index.ts`

**Ancienne logique :** aucune vérification d'authentification ni de propriété malgré `verify_jwt=true` dans `config.toml` (qui n'exige que la clé anon publique, pas une session utilisateur) — tout `paymentAttemptId` d'un tiers pouvait être utilisé pour régénérer/sonder sa session de paiement.

**Nouvelle logique :** si `payment_attempts.user_id` est renseigné (paiement lié à un compte), exige un JWT valide via `Authorization` + `auth.getUser()`, et que l'utilisateur authentifié soit le propriétaire (`userData.user.id === attempt.user_id`), sinon `403 forbidden_not_payment_owner`. Les checkouts invités légitimes (`user_id IS NULL`, achat sans compte — flux VENDRE public existant) restent inchangés pour ne pas casser ce parcours.

**Impact sécurité :** ferme la voie d'énumération/détournement de session de paiement liée à un compte.
**Niveau de risque avant correction :** élevé/critique selon impact (traité en priorité critique).
**Tests effectués :** vérification statique (présence de `auth.getUser`, de la comparaison propriétaire, du message d'erreur).

---

## 5. `supabase/functions/_shared/legacy-guard.ts`

**Ancienne logique :** `legacyFunctionDisabled()` fail-open — `DISABLE_LEGACY_FUNCTIONS==='true' OR SUPABASE_ENV==='production'` ; si les deux variables étaient absentes/mal orthographiées, la fonction retournait `false` (legacy **actif**).

**Nouvelle logique :** fail-closed — désactivé par défaut ; actif uniquement si `SUPABASE_ENV==='development'` **ET** `DISABLE_LEGACY_FUNCTIONS==='false'` sont tous deux explicitement positionnés.

**Impact sécurité :** `payment-simulate-confirm` (simulation de paiement réussi sans preuve réelle) et `validate-scan` ne peuvent plus rester actifs par oubli de configuration.
**Niveau de risque avant correction :** critique.
**⚠️ Changement de comportement opérationnel constaté :** `supabase/functions/.env` local ne contient actuellement ni `SUPABASE_ENV` ni `DISABLE_LEGACY_FUNCTIONS` — ces fonctions legacy sont donc désormais désactivées même en développement local tant que ces deux variables ne sont pas ajoutées explicitement (`SUPABASE_ENV=development` et `DISABLE_LEGACY_FUNCTIONS=false`). C'est le comportement voulu (sécurisé par défaut), mais l'équipe doit en être informée avant de chercher à utiliser ces endpoints en local.

---

## 6. `supabase/functions/process-ticket-purchase/index.ts`

**Ancienne logique :** aucun garde-fou dans le code — protégé uniquement par son absence du script `supabase:functions:deploy:prod`.

**Nouvelle logique :** ajout de `legacyFunctionDisabled()`/`legacyDisabledResponse()`, identique à `validate-scan`/`payment-simulate-confirm`.

**Impact sécurité :** ne dépend plus uniquement d'une discipline de script CI/CD en cas de déploiement manuel accidentel en production.
**Niveau de risque avant correction :** élevé (traité en critique par prudence).

---

## 7. `src/lib/env.ts`

**Ancienne logique :** `VITE_APP_ENV: z.enum([...]).default('development')` — absence/faute de frappe côté hébergeur → démarrage silencieux en mode `development`, désactivant le garde-fou `VITE_PAYMENTS_MOCK must not be true in production`.

**Nouvelle logique :** `.default('development')` retiré — la variable est obligatoire, son absence lève `Invalid environment configuration` et empêche l'app de démarrer.

**Impact sécurité :** empêche un déploiement de production de tourner silencieusement en mode paiement simulé faute de configuration.
**Niveau de risque avant correction :** critique.
**Tests effectués :** `npm run typecheck` exécuté après modification — aucune nouvelle erreur introduite (0 erreur sur `src/lib/env.ts`). `VITE_APP_ENV` confirmé déjà présent dans `.env` local, donc pas de régression du dev local.

---

## 8. `supabase/functions/_shared/credit-payments/paytech-provider.ts`

**Ancienne logique :** `PAYTECH_ENV` retombait silencieusement sur `'test'` pour toute valeur ≠ `'prod'` (absente, faute de frappe, vide), sans log ni alerte.

**Nouvelle logique :** `resolvePayTechEnv()` exige une valeur strictement `'test'` ou `'prod'` ; toute autre valeur lève une erreur explicite (`Configuration invalide : PAYTECH_ENV doit valoir exactement...`), faisant échouer l'Edge Function au lieu de démarrer en mode test sans le signaler.

**Impact sécurité :** rend visible immédiatement toute erreur de configuration du mode paiement (test vs prod), au lieu de la laisser passer inaperçue.
**Niveau de risque avant correction :** critique.
**Tests effectués :** `PAYTECH_ENV` confirmé déjà présent dans `supabase/functions/.env` local (valeur non affichée, secret) — pas de régression attendue en local.

---

## 9. `apps/mobile/lib/paytech-env.ts` + `apps/mobile/app.config.js`

**Ancienne logique :** double fallback silencieux vers `'test'` (`app.config.js` ligne 35-36 puis re-fallback dans `paytech-env.ts`).

**Nouvelle logique :** `app.config.js` ne force plus `'test'` pour ce champ (passe la valeur brute, vide si absente) ; `paytech-env.ts` exige une valeur strictement `'test'`/`'prod'` et lève une erreur explicite sinon.

**Impact sécurité :** cohérent avec le correctif #8 côté mobile.
**Niveau de risque avant correction :** critique.
**Tests effectués :** `npx tsc --noEmit` (mobile) — aucune erreur sur `paytech-env.ts`. `EXPO_PUBLIC_PAYTECH_ENV=test` confirmé déjà présent dans `apps/mobile/.env` local.

---

## Récapitulatif des tests

`node scripts/phase1b-security-fixes-test.mjs` → **16/16 vérifications statiques passées**. Ce sont des tests de présence/absence de patterns dans le code réel (même méthode que les scripts `phase*-test.mjs` existants du projet), **pas des tests d'intégration contre une base Supabase vivante** — aucun projet local n'était actif au moment de l'audit et aucune migration n'a été appliquée. Une validation en environnement de staging réel (login, appel RPC par un compte non-admin, tentative de remboursement croisé, etc.) reste nécessaire avant le lancement public.
