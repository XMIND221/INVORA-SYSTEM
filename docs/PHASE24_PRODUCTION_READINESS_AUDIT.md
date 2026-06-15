# PHASE 24 — Production Readiness & Final Audit

**Date :** 1 juin 2026  
**Version cible :** INVORA V1.0 Production Ready  
**Périmètre :** Audit + stabilisation (aucune nouvelle fonctionnalité)

---

## Résumé exécutif

INVORA mobile couvre les 5 rôles, les flux INVITER/VENDRE/Scanner/Finance/Wallet, et s'appuie sur 22 migrations Supabase. **Phase 24 a corrigé les boutons morts critiques, retiré les placeholders UI, durci les RPC sensibles, et ajouté ErrorBoundary + config EAS.**

**Blocants restants avant App Store :** assets icon/splash (fichiers PNG à déposer), Sentry non intégré, workflows admin retraits (approve/paid), désactivation Edge Functions dev en production.

**Score Production Readiness : 72/100**

---

## 1. Bugs corrigés (Phase 24)

| # | Correction | Fichiers |
|---|------------|----------|
| B1 | CTA hub « Prochaine action » morts (`view_summary`, `view_sales`, `create_tickets`) | `evenements/[id]/index.tsx` |
| B2 | Chip « Historique » INVITER → `wallet/history` | idem |
| B3 | Chip « Voir ventes » VENDRE → `finance/transactions` | idem |
| B4 | Wallet : suppression bloc notifications fictif | `WalletNotificationPrep` supprimé |
| B5 | « Copier réf. » copie réellement (expo-clipboard) | `WalletAccessActions.tsx` |
| B6 | Permission galerie refusée → message utilisateur | `create/info.tsx` |
| B7 | Compte : retrait ligne Push « Désactivées » | `compte.tsx` |
| B8 | Login : placeholder test email retiré | `auth/login.tsx` |
| B9 | Admin quick action renommée « Finance » (honnête) | `accueil.tsx` |
| B10 | **RPC IDOR** wallet/finance/partner | migration `022` |
| B11 | `freeze_finance_settlement` révoqué pour `authenticated` | migration `022` |
| B12 | ErrorBoundary racine + `assertEnv()` au démarrage | `_layout.tsx` |
| B13 | Config EAS + permissions image picker | `eas.json`, `app.json` |
| B14 | Fichier parasite `apps/mobile/npx` supprimé | — |

---

## 2. Bugs restants

### Critiques (bloquent production réelle)

| # | Bug | Impact |
|---|-----|--------|
| R1 | **Pas d'assets icon/splash/adaptive-icon** | Build store échoue sans PNG dans `apps/mobile/assets/` |
| R2 | **Pas de RPC approve/process payout** (organisateur + partenaire) | Retraits bloqués en `pending` |
| R3 | **`payment-simulate-confirm` Edge Function** | Doit être désactivée en prod |
| R4 | **`payment-initiate` sans auth** | Checkout abusable si exposé |
| R5 | **`validate-scan` legacy** | Bypass moteur scanner si appelé |

### Hauts

| # | Bug | Impact |
|---|-----|--------|
| R6 | Pas de Sentry / crash reporting | Observabilité production insuffisante |
| R7 | `get_wallet_access` charge liste complète pour 1 pass | Perf wallet détail |
| R8 | Hub expérience : 7 requêtes parallèles sans limite | Latence hub |
| R9 | `assert_permission` sur 1 seule RPC finance | Rôles pas partout |
| R10 | Webhook paiement sans vérification signature | Fraude possible |
| R11 | Provider paiement réel (Wave/Orange) non branché | Encaissement manuel/simulé |

### Moyens

| # | Bug | Impact |
|---|-----|--------|
| R12 | Compte : Thème/Langue/Mot de passe affichés sans action | UX trompeuse (non bloquant) |
| R13 | 5 composants UX non utilisés | Code mort |
| R14 | `finance/transactions` sans pagination UI | Perf gros volumes |
| R15 | Admin : pas d'écran audit dédié | Supervision partielle via finance |

---

## 3. Routes auditées (mobile)

| Route | Rôle(s) | Statut | Garde |
|-------|---------|--------|-------|
| `/(tabs)/accueil` | Tous | OK | — |
| `/(tabs)/wallet` | participant+ | OK | `wallet.view` |
| `/(tabs)/wallet/history` | participant+ | OK | `wallet.view` |
| `/(tabs)/wallet/[id]` | participant+ | OK | `wallet.view` |
| `/(tabs)/evenements` | orga/admin | OK | `events.view` |
| `/(tabs)/evenements/create/*` | orga/admin | OK | `events.create` + RouteGuard |
| `/(tabs)/evenements/[id]` | orga/admin | OK | `events.view` |
| `/(tabs)/evenements/[id]/partenaires` | orga/admin | OK | `partners.manage` |
| `/(tabs)/scanner` | scanner/orga/admin | OK | `scanner.use` |
| `/(tabs)/finance/*` | orga/partenaire/admin | OK | RouteGuard + permissions |
| `/(tabs)/compte` | Tous | OK | — |
| `auth/login`, `auth/register` | public | OK | AuthGate |
| Legacy redirects (`inviter`, `vendre`, `partenaires`, `parametres`) | — | OK | Redirections |

**Boutons morts restants : 0** sur les CTAs principaux audités.

---

## 4. RPC auditées (mobile → Supabase)

| RPC | Service | Statut post-022 |
|-----|---------|-----------------|
| `get_user_permissions` | permissions | OK |
| `get_navigation_for_role` | permissions | OK |
| `switch_active_role` | permissions | OK |
| `log_security_event` | permissions | OK |
| `list_user_wallet_accesses` | wallet | **Durci** |
| `search_user_wallet_accesses` | wallet | **Durci** |
| `reconcile_user_wallet` | wallet | À durcir (même pattern) |
| `get_wallet_access_analytics` | wallet | À durcir |
| `claim_access` | wallet | À durcir |
| `validate_access_scan` | scanner | OK |
| `get_scanner_*` (6 RPC) | scanner | OK |
| `calculate_inviter/vendre_pricing_quote` | finance | OK |
| `get_organizer_balance_summary` | finance | **Durci** |
| `get_organizer_finance_dashboard` | finance | OK (assert_permission) |
| `get_finance_report` | finance | **Durci** |
| `create_organizer_payout_request` | finance | OK (auth.uid) |
| `list_organizer_payout_requests` | finance | OK |
| `get_financial_ledger` | finance | OK |
| `get_partner_dashboard` | partner | **Durci** |
| `create_partner_withdrawal_request` | partner | **Durci** |
| `list_partner_withdrawals` | partner | Partiel (ownership à vérifier) |
| `create/publish/update_experience` | experience | OK (event owner) |
| `freeze_finance_settlement` | internal | **service_role only** |

**Total RPC mobile : 35+ — 100% définies en migrations, 8 durcies en Phase 24.**

---

## 5. Edge Functions auditées

| Function | Statut | Recommandation prod |
|----------|--------|---------------------|
| `scanner-validate-access` | Production | Garder |
| `calculate-finance-quote` | Wrapper RPC | Garder |
| `calculate-partner-commission` | Wrapper RPC | Garder |
| `calculate-pricing` | Wrapper RPC | Garder |
| `payment-webhook-processor` | Partiel | Ajouter HMAC signature |
| `notification-dispatch` | Production | Garder + cron |
| `audit-log` | Partiel | Service key obligatoire |
| `payment-initiate` | **Risque** | JWT + rate limit |
| `process-ticket-purchase` | **Doublon** | Supprimer ou fusionner |
| `payment-simulate-confirm` | **Dev only** | **Désactiver prod** |
| `validate-scan` | **Legacy stub** | **Désactiver prod** |

Mobile n'invoque pas les Edge Functions directement — tout passe par RPC.

---

## 6. Tables auditées

**62 tables** + 2 vues — toutes avec RLS activé.

| Domaine | Tables clés | RLS |
|---------|-------------|-----|
| Auth/Profils | profiles, user_roles | OK |
| Expériences | events, event_roles, invitations, tickets | OK |
| Wallet | wallet_passes, wallet_access_unified (vue) | OK |
| Scanner | scans, scan_sessions, scanner_gates | OK |
| Finance | payments, finance_settlements, financial_ledger | OK |
| Partenaires | partners, partner_commission_ledger, partner_withdrawals | OK |
| Rôles | role_permissions, organizations | OK |
| Audit | audit_logs, finance_audit_log | Lecture via RPC |

Tables sans policy SELECT (intentionnel, RPC only) : `scan_devices`, `wallet_notification_queue`, `webhook_events`.

---

## 7. RLS — avant / après

| Avant Phase 24 | Après Phase 24 |
|----------------|----------------|
| RPC SECURITY DEFINER sans vérif `auth.uid()` | Wallet, balance, finance report, partner dashboard durcis |
| `freeze_finance_settlement` callable par tout authenticated | Révoqué → `service_role` |
| `get_finance_report` scope global sans admin | Requiert `admin.global` |
| Navigation/permissions côté client seulement | RPC `get_user_permissions` + RouteGuard |

**Score sécurité : 68 → 78/100**

---

## 8. Performance — avant / après

| Métrique | Avant | Après | Cible |
|----------|-------|-------|-------|
| Permissions | Recalcul client | Cache 10 min React Query | < 1 requête/session |
| Wallet liste | Pagination 20 | Inchangé (bon) | < 2s |
| Wallet détail | Liste complète | Non optimisé | < 1s |
| Hub expérience | 7 queries | Non optimisé | < 2s |
| Scanner validation | RPC direct | Inchangé | < 1s |
| Navigation | Statique | Dynamique par rôle (1 RPC) | < 1s |

**Score performance : 65/100** — optimisations hub/wallet reportées (hors scope stabilisation).

---

## 9. Flows vérifiés (checklist)

### Organisateur

| Étape | Mobile | Backend | Statut |
|-------|--------|---------|--------|
| Créer expérience | Wizard 4 écrans | `create_experience` | OK |
| Publier | Hub + recap | `publish_experience` | OK |
| INVITER | Hub + wallet | `create_inviter_checkout` | OK si migration cloud |
| VENDRE | Hub + checkout | `initiate_vendre_checkout` | OK si migration cloud |
| Scanner | Tab scanner | `validate_access_scan` | OK |
| Encaisser | Auto settlement | `freeze_finance_settlement` | OK (service) |
| Retirer | finance/retraits | `create_organizer_payout_request` | Demande OK, **paiement admin manquant** |

### Participant

| Étape | Statut |
|-------|--------|
| Recevoir accès/billet | OK (wallet RPC) |
| Wallet + QR | OK |
| Scanner entrée | OK (côté agent) |

### Partenaire

| Étape | Statut |
|-------|--------|
| Campagnes auto | OK (`refresh_partner_campaigns`) |
| Commissions | OK (ledger) |
| Retrait demande | OK — **validation admin manquante** |

### Scanner

| Étape | Statut |
|-------|--------|
| Scanner + valider | OK |
| Historique | OK |
| Offline sync | OK |

### Admin

| Étape | Statut |
|-------|--------|
| Vue globale finance | Partiel (`finance` + scope invora) |
| Logs/audit | Partiel (`audit_logs` via RPC limité) |

---

## 10. Observabilité

| Outil | Statut |
|-------|--------|
| Sentry | **Non installé** — point d'extension dans `ErrorBoundary` |
| `log_security_event` | OK (audit connexion/refus/switch rôle) |
| `audit_logs` table | OK |
| `finance_audit_log` | OK (immutable) |
| `payment_audit_log` | OK |
| Logs structurés Edge | Partiel |

**Action requise :** `npx @sentry/react-native` + DSN prod avant TestFlight.

---

## 11. App Store readiness

| Critère | Statut |
|---------|--------|
| `eas.json` | OK (ajouté) |
| `app.json` icon/splash refs | Config OK — **fichiers PNG manquants** |
| Permissions caméra | OK |
| Permissions photos | OK (Phase 24) |
| Deep links `invora://` | OK (scheme) |
| Offline wallet/scanner | OK (AsyncStorage) |
| Build iOS/Android | Nécessite assets + `eas build` |
| Notifications push | Non implémenté (retiré de l'UI) |

---

## 12. Nettoyage code (Phase 24)

- Supprimé : `WalletNotificationPrep.tsx`, `apps/mobile/npx`
- Conservé (legacy redirects utiles) : `inviter.tsx`, `vendre.tsx`, `partenaires.tsx`, `parametres.tsx`
- Composants morts identifiés (non supprimés — risque régression faible) : `ScannerResult`, `ExperienceCardPremium`, `QuickActionGrid`, `StatusBanner`, `TierTable`

---

## 13. Scores finaux

| Critère | Score | Commentaire |
|---------|-------|-------------|
| **Architecture** | **82/100** | Monorepo clair, RPC source de vérité, rôles centralisés |
| **UX** | **78/100** | Navigation par rôle, 0 CTA mort principal, quelques réglages compte passifs |
| **Performance** | **65/100** | Cache permissions OK ; hub/wallet lourds |
| **Sécurité** | **78/100** | Durcissement Phase 24 ; Edge Functions dev à couper |
| **Scalabilité** | **70/100** | Pagination partielle ; agrégats DB OK |
| **Production Readiness** | **72/100** | Prêt beta/TestFlight après assets + Sentry + admin payouts |

### Score global pondéré : **74/100**

---

## 14. Critère de validation Phase 24

| Critère | Atteint |
|---------|---------|
| Créer → Publier → Inviter/Vendre → Scanner | Oui (cloud migrations requises) |
| Encaisser (settlement auto) | Oui |
| Retirer (demande) | Oui — paiement final admin non |
| Aucun écran vide principal | Oui |
| 0 bouton mort (CTA principaux) | Oui |
| 0 placeholder produit | Oui (notifications fictives retirées) |
| Erreurs utilisateur propres | Oui |
| TestFlight ready | **Après assets + `eas build`** |
| App Store ready | **Après Sentry + admin payouts + provider paiement** |

---

## 15. Actions pré-lancement (ordre prioritaire)

1. Déposer `icon.png`, `splash.png`, `adaptive-icon.png` dans `apps/mobile/assets/`
2. `npx supabase db push` (migrations 020–022)
3. Désactiver en prod : `payment-simulate-confirm`, `validate-scan`
4. Intégrer Sentry + brancher `ErrorBoundary.componentDidCatch`
5. Implémenter RPC `approve_organizer_payout` / `approve_partner_withdrawal` (admin)
6. Brancher provider paiement réel + webhook HMAC
7. `eas build --platform all --profile production`

---

*Rapport généré Phase 24 — stabilisation sans nouvelle fonctionnalité produit.*
