# AUDIT FORENSIQUE COMPLET — INVORA V2

**Date :** 2026-06-02  
**Périmètre :** dépôt `INVORA SYSTEM` (frontend Vite/React, Supabase, Edge Functions, scripts)  
**Méthode :** analyse statique du code source et des migrations — **aucune modification, aucun test runtime exécuté pour ce livrable**  
**Projet Supabase cible du code :** `njucvyxucacgiztaczkn` (`.env`, `supabase/config.toml`, CLI)

---

## 1. Résumé exécutif

INVORA V2 est une **architecture dual-stack** : un backend Supabase riche (17 migrations, 90+ RPC, 11 Edge Functions, RLS partiel) et un frontend Lovable **hétérogène** où certains univers sont production-ready (événements, scanner, partenaire, billetterie/wallet côté RPC) et d'autres restent **100 % mock en mémoire** (INVITER critique).

**Verdict :** le produit n'est **pas production-ready** en l'état. Il est **démontrable en démo** si l'on reste sur les parcours branchés Supabase et le bon projet cloud. Le risque principal n'est pas l'absence de code backend, mais la **désynchronisation frontend ↔ Supabase** et les **fallbacks silencieux** vers fixtures.

**Production Ready Global : 52 / 100**

| Axe | Note /10 |
|-----|----------|
| Architecture | 6 |
| Backend | 7 |
| Frontend | 5 |
| UX | 6 |
| Sécurité | 5 |
| Paiements | 6 |
| Notifications | 5 |
| Mobile | 5 |
| Scalabilité | 6 |

---

## 2. Cartographie complète

### 2.1 Pages (49) — `src/pages/lovable/`

| Page | Route(s) typique(s) | Statut données |
|------|---------------------|----------------|
| WelcomePage | `/` | Statique |
| AuthPage | `/auth` | Supabase Auth |
| AccueilPage | `/accueil` | Mixte (organizer: Supabase events ; autres: copy/mock) |
| EvenementsPage | `/evenements` | Supabase (`useOrganizerEvents`) |
| EventHubPage | `/evenements/:id` | Supabase |
| EventAnalyticsPage | `.../analytics` | Partiel |
| EventRayonnerPage | `.../rayonner` | Partiel / UI |
| EventMediasPage | `.../medias` | Partiel |
| DesignStudioPage | `.../design` | RPC design + store local |
| DesignDiversityPage | `/design/diversity` | Démo |
| CreerPage | `/creer` | Supabase publish RPC |
| ParcoursPage | `/parcours` | Supabase si `?event=` |
| InviterHubPage | `.../inviter` | **Mock store** |
| InviterGuestsPage | `.../inviter/guests` | **Mock** |
| InviterDistributePage | `.../inviter/distribuer` | **Mock + RPC enqueue** (si UUID) |
| InviterAnalyticsPage | `.../inviter/analytics` | **Mock** |
| InviterPricingPage | `.../inviter/tarifs` | RPC finance + mock fallback |
| VendreHubPage | `.../vendre` | Mixte RPC + vendre.store mock |
| VendreTicketsPage | `.../vendre/billets` | RPC ticket_types |
| VendrePublishPage | `.../vendre/publier` | Partiel |
| VendreAnalyticsPage | `.../vendre/analytics` | RPC analytics |
| VendreRayonnerPage | `.../vendre/rayonner` | UI |
| PublicTicketingPage | `/billetterie/:id` | RPC public |
| TicketPurchasePage | `/billetterie/:id/acheter` | RPC + payment |
| CheckoutPage | `/checkout/:id` | RPC / mock payment |
| PaymentStatusPage | `/paiement/statut/:id` | RPC |
| TicketPublicPage | `/ticket/:token` | RPC public ticket |
| InvitePublicPage | `/invite/:token` | **Mock** (pas `get_invitation_by_token`) |
| ScannerPage | `/scanner` | **RPC** |
| ScannerHistoryPage | `/scanner/historique` | RPC |
| ScannerAnalyticsPage | `/scanner/analytics` | RPC |
| ScannerSearchPage | `/scanner/recherche` | RPC |
| AccesPage | `/mes-acces`, `/acces` | RPC wallet + **mock merge** |
| AccessDetailPage | `/mes-acces/:id` | Partiel |
| WalletHistoryPage | `.../historique` | RPC |
| WalletAnalyticsPage | `.../analytics` | RPC |
| WalletSearchPage | `.../recherche` | RPC |
| PartenairesPage | `/partenaires` | **RPC** |
| PartnerCampaignPage | `.../campagnes/:id` | RPC |
| PartnerWalletPage | `/partenaires/wallet` | RPC |
| PartnerWithdrawalsPage | `/partenaires/retraits` | RPC |
| PartnerAnalyticsPage | `/partenaires/analytics` | RPC |
| PartnerRayonnerPage | `/partenaires/rayonner/:id` | RPC media kit |
| PartnerRedirectPage | `/p/:code/:eventId` | RPC click |
| OrganizerFinancePage | `/finance` | RPC + **mock ledger fallback** |
| FinanceReportsPage | `/finance/rapports` | RPC + mock fallback |
| ParametresPage | `/parametres` | Auth link |
| UniverseShortcutPage | `/u/:universe` | Redirect |
| NotFoundPage | `*` | UI |

**Mort / orphelin (référence uniquement) :** `src/integration/lovable/bundle/` (TanStack Start, **non monté** par `npm run dev` racine).

### 2.2 Routes (50+ chemins) — `src/integration/lovable/routes.tsx`

Voir liste agent §1. Points notables :

- `/auth` enregistré **deux fois** (`LOVABLE_ROUTES.auth` + `ROUTES.auth`) — redondant, pas bloquant.
- Routes publiques hors `RoleRouteGuard` : invite, billetterie, ticket, checkout, paiement, partenaire redirect.
- `RoleRouteGuard` uniquement sous `LovableAppLayout`.

### 2.3 Composants Lovable — `src/components/lovable/` (~40+ fichiers)

| Composant | Utilisation | Statut |
|-----------|-------------|--------|
| BottomNav | Navigation | Actif — bug highlight sous-routes |
| RoleContextBar | Contexte | Actif |
| RoleRouteGuard | Sécurité UX | Actif — **non sécurité réelle** |
| PageHeader, Stat, FlowStrip | UI | Actif — souvent statique |
| ScannerResultOverlay, ScannerLivePanel | Scanner | Actif — RPC |
| WalletNotificationPrep | Wallet | Actif — **RPC prefs** (plus mock) |
| PaymentProviderSelect, CheckoutTrustBar | Paiement | Actif |
| DesignEnginePreview | Design | Actif — fixture offline possible |
| InviterStatusBadge, VendreWorkflowStrip | Univers | Actif |
| ui-states/* | États | Actif — partiellement utilisé |

**Dupliqué :** bundle `src/integration/lovable/bundle/src/components/` (copie shadcn, non utilisée en prod racine).

### 2.4 Stores Zustand — `src/store/`

| Store | Rôle | Source données | Verdict |
|-------|------|----------------|---------|
| auth.store | Session | Supabase Auth | Utilisé |
| event.store | Draft studio | Local | Utilisé |
| design.store | Preview design | Engine local | Utilisé |
| scanner.store | Session/pause/gate | Local | Utilisé (complément RPC) |
| inviter.store | **Tout INVITER** | **inviter-mock** | **Bloquant prod** |
| vendre.store | Types/prix preview | vendre-mock | Partiel — pages utilisent aussi RPC |
| partner.store | Campagnes | partner-mock | **Orphelin** (pages → partner.service) |
| finance.store | Ledger/payouts cache | finance-mock | Fallback silencieux |
| access.store | Wallet merge | inviter+vendre stores | **Hybride faux** |

### 2.5 Services — `src/services/`

| Service | Supabase | Mock/Store | Verdict |
|---------|----------|----------|---------|
| events.service | RPC + tables | — | Production |
| scanner.service | RPC | store session | Production |
| partner.service | RPC | edge fallback | Production |
| vendre.service | RPC | vendre-mock pricing | Mostly prod |
| wallet.service | RPC | — | Production |
| tickets.service | RPC | — | Production |
| payment.service | RPC | **mock si VITE_PAYMENTS_MOCK≠false** | Partiel |
| notification.service | RPC | — | Enqueue only |
| finance.service | RPC | **mock fallback** | Partiel |
| design.service | RPC | fixture comment | Partiel |
| access.service | RPC | **inviter.store merge** | Cassé métier |
| inviter.service | — | **100% inviter.store** | **Non prod** |
| invitations.service | table direct | — | **Non branché UI** |
| scans.service | table direct | — | Legacy? |
| profiles.service | profiles table | — | Auth |
| checkout.service | → payment | — | Thin |
| analytics.service | analytics_events | — | Partiel |
| drafts.service | experience_drafts | — | Partiel |
| partners.service | legacy tables | — | Possible mort |

### 2.6 Tables Supabase (principales)

`profiles`, `events`, `event_roles`, `event_settings`, `event_metrics`, `invitations`, `access_types`, `invitation_distributions`, `ticket_types`, `tickets`, `ticket_distribution_log`, `transactions`, `payment_attempts`, `payments`, `payment_providers`, `payment_audit_log`, `scans`, `scanner_gates`, `scanner_team_members`, `scanner_audit_log`, `scanner_offline_queue`, `scanner_security_events`, `scan_sessions`, `scan_devices`, `partners`, `partner_campaigns`, `partner_tracking_events`, `partner_commission_ledger`, `partner_withdrawal_requests`, `partner_media_kits`, `wallet_passes`, `wallet_access_unified` (vue), `access_audit_log`, `notification_*` (6 tables), `notifications` (in-app), `analytics_events`, `audit_logs`, `media_assets`, `drafts`, `design` tables (migration 07), `finance` tables (09), etc.

**Vues :** `wallet_access_unified`, `scan_logs`, `scan_events`, `partner_profiles`, `partner_wallets`, etc.

### 2.7 RPC (90+, dédupliquées)

Regroupées par domaine — plusieurs fonctions existent en **double version** (migration 05 vs 14 pour scanner ; 10 vs 12 pour ticketing).

**Critique :** le frontend n'appelle pas les RPC inviter (guests CRUD, list) — elles existent pourtant (`get_invitation_by_token`, `mark_invitation_opened`, `claim_invitation`, `enqueue_inviter_distributions`).

### 2.8 Edge Functions (11)

| Function | Rôle | Prod? |
|----------|------|-------|
| payment-webhook-processor | Webhook paiement | Oui si déployé |
| payment-initiate | Checkout vendre | Oui |
| payment-simulate-confirm | **Simule paiement** | **Dev only** |
| process-ticket-purchase | Doublon initiate | Redondant |
| scanner-validate-access | RPC validate | Oui |
| validate-scan | Insert scan simple | **Legacy / danger** |
| calculate-pricing | Commission | Oui |
| calculate-finance-quote | Devis | Oui |
| calculate-partner-commission | Commission | Oui |
| notification-dispatch | Queue email/WA | Oui + secrets |
| audit-log | Insert audit | Oui |

### 2.9 Providers externes

| Provider | Usage | Réel / simulé |
|----------|-------|---------------|
| Supabase Auth/DB | Core | Réel |
| Resend | notification-dispatch | Si `RESEND_API_KEY` |
| WhatsApp Cloud API | notification-dispatch | Si tokens |
| ngrok | Dev mobile | Doc only |
| Stripe/autre PSP | — | **Non intégré** (providers table + webhook générique) |

### 2.10 Dépendances clés (`package.json`)

React 19, Vite, TanStack Query, Zustand, Supabase JS 2.49, date-fns, framer-motion, html5-qrcode, qrcode, zod, tailwind 4.

**Scripts test :** phase10, 11a, 11b, 11d, 11e, 11f (scripts node isolés, **pas e2e**).

**Pas de :** Vitest, Playwright, Cypress dans dependencies visibles.

### 2.11 Légende cartographie

| Tag | Signification |
|-----|----------------|
| Utilisé | Chemin actif prod racine |
| Partiel | RPC ou UI incomplète |
| Non utilisé | Présent, jamais importé par app |
| Mort | bundle TanStack |
| Orphelin | partner.store |
| Dupliqué | validate-scan / validate_access_scan, payment-initiate / process-ticket-purchase |

---

## 3. Audit des rôles

### 3.1 Modèle

| Couche | Mécanisme |
|--------|-----------|
| DB | `profiles.primary_role` enum : organisateur, participant, partenaire, scanner, **admin** |
| DB événement | `event_roles` : owner, organizer, staff, scanner, partner |
| UI | `useRole()` : profile auth OU `localStorage` `invora.role` |
| UI garde | `RoleRouteGuard` + `isPathAllowed()` — **cosmétique** |

**Admin :** défini en DB et `ROLE_PERMISSIONS`, mais **exclu de `LovableRole`** → traité comme organisateur en UI ou via storage.

### 3.2 Par rôle

#### Organisateur

| Aspect | État |
|--------|------|
| Pages visibles | Accueil, événements, créer, finance, parcours, partenaires (nav!), paramètres, tous `/evenements/*` |
| Interdit UX | `/scanner` (sauf changement rôle local), `/mes-acces` strict |
| Actions OK | CRUD événements RPC, publish, design RPC partiel |
| Actions manquantes | INVITER réel, analytics global, équipe/scanner assignment UI |
| Incohérences | Nav « Partenaires » pour organisateur ; peut voir pages partenaire sans être partenaire |

#### Invité (participant)

| Aspect | État |
|--------|------|
| Pages | Accueil, mes-acces/*, paramètres |
| Public | /invite, /ticket sans guard |
| Claim | RPC `claim_access` si branche ; InvitePublicPage utilise **demo-user** |
| Wallet | RPC + données inviter mock injectées via access.store |

#### Partenaire

| Aspect | État |
|--------|------|
| Pages | Accueil, /partenaires/*, paramètres |
| Backend | partner.service → RPC solide |
| Conflit | Rôle choisi au Welcome vs `profiles.primary_role` peut diverger |

#### Scanner

| Aspect | État |
|--------|------|
| Pages | Accueil, /scanner/*, paramètres |
| Backend | scanner.service RPC OK |
| Manque | UI gestion équipe, assignation gates en masse |

#### Admin

| Aspect | État |
|--------|------|
| UI | Pas de console admin dédiée |
| Sécurité | Même surface qu'organisateur + DB role |

### 3.3 Confusions rôles identifiées

1. **Welcome role** (localStorage) ≠ **Supabase profile** après login.  
2. **Organisateur** voit onglet Partenaires (promotion, pas rôle).  
3. **Participant** vs « invité » : copy wallet OK, données pas wallet seul.  
4. **RoleRouteGuard** : redirect silencieux sans toast.  
5. **event_roles** scanner non exposé dans UI onboarding.  
6. **admin** invisible dans navigation.

---

## 4. Audit des univers

| Univers | Fonctionnel | Partiel | Mock | Cassé | Non connecté |
|---------|-------------|--------|------|-------|--------------|
| **INVITER** | Pricing RPC, enqueue distribution RPC | Pages hub/guests/analytics | **Store entier** | Invite public | `invitations.service`, RPC guest list |
| **VENDRE** | Public ticketing, claim, payment RPC, scanner tickets | Publish, store pricing preview | Fallback pricing | — | — |
| **PARTENAIRE** | Dashboard, wallet, withdrawals RPC | Rayonner UI | store mort | — | — |
| **SCANNER** | validate, history, analytics, offline | Session UI | mock file exists | validate-scan legacy | Realtime live |
| **WALLET** | list/search/analytics RPC | access.store merge | inviter guests in wallet | Claim demo-user | — |
| **FINANCE** | balance RPC, payout RPC | Ledger/report mock fallback | MOCK_ORGANIZER_* | — | Partner finance scope |
| **DESIGN** | upsert RPC | Preview local | offline fixture | — | Storage assets upload? |
| **RAYONNER** | Partner media kit RPC | Event/Vendre pages UI | — | — | Email/WA broadcast |
| **NOTIFICATIONS** | Queue, prefs, templates SQL | Dispatch edge | **invora_sim** provider | Cron sans vault | Resend/WA keys |
| **PAYMENTS** | Webhook + RPC engine | **Default mock ON** | payment-mock | — | Real PSP keys |

### À terminer

- INVITER frontend branché sur Supabase.  
- Finance ledger/payouts 100% RPC sans fallback mock.  
- Payment mock désactivé en prod + PSP réel.  
- InvitePublicPage → `get_invitation_by_token`.  
- Design media upload Storage.  
- Admin console.

### À supprimer / fusionner

- `validate-scan` edge function (garder `scanner-validate-access`).  
- `process-ticket-purchase` si identique à `payment-initiate`.  
- `partner.store` ou le brancher.  
- `scans.service` direct insert si RPC obligatoire.  
- Bundle TanStack sous `integration/lovable/bundle/` (archiver).

---

## 5. Audit des flux

### Organisateur

| Étape | État | Bloquant |
|-------|------|----------|
| Créer | RPC `create_experience` | Non |
| Configurer | Draft store + update RPC | Partiel |
| Publier | RPC `publish_experience` | Non si auth OK |
| Inviter | UI mock — pas de guests DB | **Oui P0** |
| Distribuer | RPC si UUID ; sinon mock | **Oui P0** |
| Analyser | Event analytics partiel ; inviter mock | Partiel |

### Invité

| Étape | État |
|-------|------|
| Recevoir | Lien /invite/:token — **mock** |
| Réclamer | RPC possible ; page force demo-user |
| Accéder | Wallet RPC |
| Historique | RPC |

### Partenaire

| Étape | État |
|-------|------|
| Partager | RPC click + redirect |
| Convertir | RPC attribution + commission |
| Commission | ledger |
| Retrait | RPC withdrawal |

### Scanner

| Étape | État |
|-------|------|
| Scanner | RPC validate |
| Valider | OK |
| Sync offline | RPC batch + local queue |

### Acheteur

| Étape | État |
|-------|------|
| Choisir billet | RPC public |
| Payer | RPC/mock selon env |
| Recevoir billet | RPC ticket public |
| Réclamer | RPC claim_ticket |

### Flux cassés (liste)

1. INVITER bout-en-bout (organisateur → invité réel).  
2. Invitation publique par token (mock).  
3. Wallet montrant invités fictifs.  
4. Paiement checkout inviter si mock ON sans webhook réel.  
5. Finance rapport si RPC fail → fausses données.  
6. Parcours sans eventId → UX vide.  
7. Créer → hub si mauvais slug/id (résolu partiellement par events.service).

---

## 6. Audit des données non réelles

### Fichiers mock / fixtures

| Fichier | Contenu |
|---------|---------|
| `inviter-mock.ts` | Guests, access types |
| `vendre-mock.ts` | Ticket types, pricing |
| `partner-mock.ts` | Campaigns, profile |
| `finance-mock.ts` | Balance, ledger, payouts |
| `payment-mock.ts` | Providers, checkout, confirm |
| `scanner-mock.ts` | Session, history (deprecated) |
| `wallet-access-mock.ts` | Notifications prep (deprecated), demo-user |
| `organizer-mock.fixture.ts` | Events (tests) |
| `payment-mock` via `VITE_PAYMENTS_MOCK` | Default **true** in .env.example |

### Hardcoded / demo

| Emplacement | Valeur / comportement |
|-------------|----------------------|
| `InvitePublicPage` | `userId = 'demo-user'` |
| `inviter.service` | `eventTitle: 'Expérience INVORA'` |
| `inviter.store` | `walletUserId: 'demo-user'` |
| `AccueilPage` participant | Copy « Soirée Velours » |
| `AccueilPage` partenaire/scanner | Stats literals |
| `design.service` | comment fixture offline |
| `notification-dispatch` | `invora_sim` provider |

### Fallbacks silencieux (RPC fail → mock)

- `payment.service` → `mockListProviders`, mock checkout.  
- `finance.service` → `MOCK_ORGANIZER_BALANCE`, `useFinanceStore.getReport`.  
- `vendre.service` → `fixturePricingForPrice`.  
- `finance.service` inviter quote → `fixtureInviterQuote`.

### Où utilisé en prod path

- **Tout parcours INVITER** via inviter.store.  
- **Wallet** via access.store merge.  
- **Paiements** si `.env` garde `VITE_PAYMENTS_MOCK=true`.  
- **Finance UI** si RPC erreur (organisateur non connecté ou RLS).

---

## 7. Audit Auth

| Fonction | État |
|----------|------|
| Inscription | AuthPage → Supabase signUp |
| Connexion | AuthPage → signInWithPassword |
| Déconnexion | `signOut()` existe — **pas de bouton UI** repéré |
| Confirmation email | Dépend config Supabase ; rate limit documenté |
| Reset password | **Absent** (pas d'UI ni wrapper) |
| Session | AuthProvider + persist |
| Refresh token | Géré par supabase-js |
| Claims | JWT standard Supabase |
| Profils | trigger `handle_new_user` |
| Rôles | profiles.primary_role ; pas sync auto avec Welcome |

### Failles / incohérences

1. **Deux projets Supabase** possibles (utilisateur sur `xovt…` vs app sur `njuc…`) → utilisateurs inexistants côté app.  
2. **Clés API** : publishable `sb_publishable_*` vs legacy JWT — vérifier compatibilité client.  
3. **Welcome role** vs **profile** après login.  
4. **Pas de reset password**.  
5. **Invite claim** avec demo-user.  
6. **Rate limit email** sur signUp (quota Supabase, pas bug app si guard OK).  
7. **`.env` local** peut contenir secrets (gitignore — ne pas commiter).  
8. **Admin** sans surface dédiée.

---

## 8. Audit Supabase

### Points forts

- Migrations structurées phases 3–11.  
- RLS activé sur nombreuses tables (invitations, scans, partner, notifications, etc.).  
- SECURITY DEFINER RPC pour opérations sensibles.  
- Triggers audit (payments, scans, security).  
- Wallet unified view.

### Manques

- RPC **liste/crud invités** côté organisateur (add guest bulk) — données via tables directes non exposées au front.  
- **Tests RLS** automatisés absents.  
- **Cron** notification dépend Vault secrets (peut ne pas être planifié).  
- **Realtime** configuré client mais usage minimal (`realtime.ts` event channel).  
- **Storage** buckets définis constants — upload couverture/medias partiel.  
- **Duplicate RPC** scanner entre migrations 05/14 — risque confusion déploiement.

### Inutilisé côté app

- `invitations.service.ts` (insert direct).  
- `wallet_notification_queue` (préparé, pas UI).  
- `experience_drafts` table vs event.store local.  
- Edge `validate-scan`.

### Dangereux si mal déployé

- `payment-simulate-confirm` en production.  
- `process_notification_queue_batch` + sim provider masque échecs.  
- RPC SECURITY DEFINER sans garde fine → dépendre de checks internes (à auditer ligne par ligne en durcissement).  
- **RoleRouteGuard** donne fausse confiance sécurité.  
- **GRANT** service_role sur fonctions sensibles (normal) — fuite clé = catastrophe.

### Index

Présents sur colonnes clés (events, invitations, scans) — correct pour MVP ; charge extrême non testée.

---

## 9. Audit Paiements

| Composant | État |
|-----------|------|
| Checkout inviter/vendre RPC | Implémenté |
| Webhook processor | Edge function |
| Transactions / payment_attempts | Tables + triggers |
| Réconciliation | RPC `reconcile_payment_attempt` |
| Commissions | Partner + invora commission engine |
| Retraits | Organizer + partner withdrawal RPC |
| Wallets | wallet_passes + unified view |
| Refunds | RPC `create_payment_refund` |
| **Mock default** | `VITE_PAYMENTS_MOCK !== 'false'` → **true par défaut** |
| PSP réel | Table `payment_providers` — intégration webhook générique, pas Stripe SDK front |

### Bloquants production

1. Désactiver mock + configurer webhook URL prod.  
2. Ne jamais déployer `payment-simulate-confirm` en prod.  
3. Tester cycle complet billet → webhook → tickets générés.  
4. Inviter checkout sans inviter engine réel = désalignement.

---

## 10. Audit Notifications

| Canal | Réel | Simulé |
|-------|------|--------|
| Email | Resend si clé Edge | `invora_sim` |
| WhatsApp | Graph API si clés | sinon sim |
| In-App | insert `notifications` + batch SQL | OK |
| Queue | Tables + claim/finalize RPC | OK |
| Retry | finalize + backoff SQL | Partiel |
| Templates | SQL seed | OK |
| Tracking | deliveries + logs | Pas de webhook open tracking branché front |
| Cron | pg_cron + pg_net | Dépend Vault |

**Front :** enqueue inviter/ticket RPC ; pas d'envoi client. **Correct.**

**Manque :** rappels planifiés (`scheduled_at`), Rayonner broadcasts, SMS phase 2.

---

## 11. Audit Mobile (analyse statique + `AUDIT_UI_MOBILE.md`)

Référence croisée `AUDIT_UI_MOBILE.md` (2026-06-01).

| Problème | Détail |
|----------|--------|
| Bottom nav | Sous-routes non highlight |
| Overflow | Listes inviter, scanner search |
| Zones touch | Boutons QR télécharger non fonctionnels |
| Scroll | max-h sur listes distribuer |
| Safari/iPhone | Non testé automatiquement |
| ngrok | Page interstitielle Visit Site |

**Scanner caméra :** nécessite HTTPS (ngrok OK).

---

## 12. Audit UX

1. **Double navigation** : Welcome role vs profil auth.  
2. **Organisateur → onglet Partenaires** : confusion métier.  
3. **Redirect guard** sans message.  
4. **Mes accès** vs rôle participant — bien expliqué en copy, mal respecté par données.  
5. **Analytics « globales »** lien trompeur.  
6. **Parcours** nécessite `?event=`.  
7. **Étapes studio** vs publication — OK mais dense.  
8. **404** amélioré (NotFoundPage) — récent.  
9. **Paramètres** minimal (auth link seulement).  
10. **Complexité** : 49 pages, multiples hubs.

---

## 13. Audit Performance

| Zone | Risque |
|------|--------|
| Re-renders | React Query aide ; stores inviter/vendre larges |
| Queries | Beaucoup de `enabled: !!eventId` OK ; invalidations partielles |
| Stores | inviter.store recalc analytics sur chaque mutate |
| Composants | framer-motion, html5-qrcode — lourds si partout |
| Bundle | manualChunks vendor/supabase/query — bien |
| Code mort | bundle/, partner.store, scanner-mock imports |
| Double fetch | AuthProvider getSession + onAuthStateChange |

Pas de profiling runtime effectué.

---

## 14. Audit Sécurité

| Risque | Sévérité | Détail |
|--------|----------|--------|
| Garde routes client only | Haute | Contournement par URLs publiques / API directe |
| INVITER mock | Haute | Fausses démos, pas fraude prod mais trompe investisseur |
| Payment mock ON | Haute | Faux sentiment paiement validé |
| payment-simulate-confirm | Critique si prod | Confirme paiements sans argent |
| Secrets dans .env local | Moyenne | gitignore — discipline équipe |
| Clés partagées chat | Moyenne | Rotation recommandée |
| demo-user claim | Haute | Attribution wallet incorrecte |
| RLS | Moyenne | Existe mais non prouvé exhaustivement |
| Edge validate-scan | Moyenne | Bypass moteur validate_access_scan |
| escalate privilèges | Moyenne | RPC DEFINER — revue nécessaire |
| Fraude scanner | Basse | RPC vérifie duplicate + security_events |
| XSS | Basse | React échappe par défaut ; pas de dangerouslySetInnerHTML repéré |

**Manipulations frontend :** tout appel RPC avec JWT utilisateur — surface normale si RLS/RPC corrects.

---

## 15. Liste des bugs (constat code)

| ID | Sévérité | Description |
|----|----------|-------------|
| B01 | P0 | `inviter.service` 100% mock — pas de guests DB |
| B02 | P0 | `InvitePublicPage` n'appelle pas `get_invitation_by_token` |
| B03 | P0 | `access.store` fusionne inviter mock dans wallet |
| B04 | P0 | `VITE_PAYMENTS_MOCK` true par défaut |
| B05 | P1 | `finance.service` fallback mock silencieux |
| B06 | P1 | `InvitePublicPage` claim avec `demo-user` |
| B07 | P1 | Deux projets Supabase documentés (confusion utilisateur) |
| B08 | P1 | Pas de reset password |
| B09 | P1 | Pas de déconnexion UI |
| B10 | P1 | Bottom nav sous-routes inactive |
| B11 | P1 | `inviter.service.distribute` ignore RPC si IDs non-UUID (mock ids) |
| B12 | P2 | Double route `/auth` |
| B13 | P2 | `partner.store` orphelin |
| B14 | P2 | Edge `validate-scan` vs `scanner-validate-access` |
| B15 | P2 | `process-ticket-purchase` redondant |
| B16 | P2 | Manifest version routes ≠ package (11f vs phase10) |
| B17 | P2 | Admin role sans UI |
| B18 | P2 | Organisateur nav inclut Partenaires |

---

## 16. Incohérences architecture

1. **Backend-first inviter, frontend-last.**  
2. **Deux stacks routing** (Vite app vs bundle TanStack).  
3. **Trois sources vérité wallet** : RPC, inviter store, vendre store.  
4. **Phase docs** (11A–11F) vs **UI** encore phase mock sur inviter.  
5. **Types** : `database.generated.ts` peut diverger si types pas regénérés après push.

---

## 17. Rôles incomplets

- **Admin** : DB oui, produit non.  
- **Scanner lead / chef_scanner** : DB `scanner_team_members` — UI limitée.  
- **Staff organizer** : `event_roles.staff` — pas de permissions fines UI.  
- **Participant** : pas de distinction invité acheteur vs invité listé.

---

## 18. Mocks restants (liste exhaustive)

1. `inviter-mock.ts` — **actif via store**  
2. `vendre-mock.ts` — fallback pricing + store seed  
3. `partner-mock.ts` — store only  
4. `finance-mock.ts` — fallback balance/report  
5. `payment-mock.ts` — **actif si env**  
6. `scanner-mock.ts` — deprecated file  
7. `wallet-access-mock.ts` — demo-user + deprecated notifications  
8. `organizer-mock.fixture.ts` — tests  
9. `payment-mock` flag default in `.env.example`  
10. `VITE_INVITER_MOCK` / `VITE_VENDRE_MOCK` in example — **non lus par code** sauf payment

---

## 19. Blocages production (P0/P1/P2)

### P0 — Critique (bloquant lancement)

1. Brancher **INVITER** complet sur Supabase (remplacer inviter.store par RPC + `invitations` / `enqueue_inviter_distributions`).  
2. **InvitePublicPage** → RPC token + claim réel (`claim_invitation`).  
3. **Wallet** : retirer merge inviter mock (`access.service`).  
4. **`VITE_PAYMENTS_MOCK=false`** en prod + webhook + PSP.  
5. Interdire **payment-simulate-confirm** en prod.  
6. Aligner **projet Supabase** (un seul ref, doc équipe).  
7. Supprimer **demo-user** des parcours claim.

### P1 — Important

1. Finance ledger/payouts 100% RPC (fail visible si erreur).  
2. Reset password + sign out UI.  
3. Tests e2e auth, paiement, scan, claim.  
4. Déployer notification-dispatch + Vault + Resend/WA.  
5. Régénérer types après migrations.  
6. Role guard : message + alignement nav/rôles.  
7. Supprimer edge `validate-scan` ou rediriger vers RPC.  
8. Inviter distribute : toujours appeler RPC avec vrais UUID.

### P2 — Amélioration

1. Nettoyer bundle TanStack mort.  
2. Supprimer partner.store ou documenter.  
3. Realtime scanner dashboard.  
4. Analytics organisateur multi-événements.  
5. Admin console.  
6. Bottom nav prefix match.  
7. Tests unitaires moteurs (engines OK, scripts phase11x).  
8. Performance profiling.

---

## 20. Synthèse par domaine demandé

| Domaine | Prêt prod? | Commentaire |
|---------|------------|-------------|
| Frontend | Non | Mock inviter + fallbacks |
| Backend SQL | Oui partiel | Moteur riche, partiellement branché |
| Supabase Auth | Partiel | OK si bon projet + confirm off |
| RLS | Partiel | Présent, audit complet manuel requis |
| RPC | Oui | Sous-utilisées côté inviter UI |
| Edge Functions | Partiel | Déploiement + secrets |
| Navigation | Partiel | Guard UX only |
| Paiements | Partiel | Mock default |
| Invitations | Non (UI) | SQL oui |
| Billetterie | Mostly | E2E à valider |
| Wallet | Partiel | RPC OK, données polluées |
| Scanner | Oui | Moteur 11E |
| Partenaires | Oui | 11D |
| Notifications | Partiel | Sim + cron setup |
| Analytics | Partiel | Event + wallet + partner |
| Finance | Partiel | Balance RPC, ledger mock |
| Design | Partiel | RPC identity |
| Rayonner | Partiel | Media kit partner |
| WhatsApp/Email | Partiel | Edge dispatch |
| Storage | Partiel | Peu branché front |
| Realtime | Non | Config only |
| Cron | Partiel | migration 17 |
| Tests | Faible | Scripts logiques only |
| Build | Oui | tsc + vite build OK (dernier état connu) |

---

## 21. Documents d'audit existants (références)

- `AUDIT_UI_MOBILE.md` — UI mobile détaillé (juin 2025).  
- `PHASE11A` … `PHASE11F` — livrables phases.  
- `docs/TEST_USER_AUTH.md` — auth + multi-projet.  
- `NOTIFICATION_CRON_SETUP.md` — ops notifications.

Ce document **consolide et dépasse** les audits phase en constat forensique global.

---

## 22. Conclusion

INVORA V2 est un **prototype avancé** avec un **backend Supabase digne d'un produit** et un **frontend encore en transition** : la moitié des univers est réelle, l'autre moitié (surtout **INVITER** et les **fallbacks silencieux**) empêche une mise en production honnête.

**Priorité absolue :** une seule source de vérité Supabase, INVITER branché, paiements sans mock, wallet sans données fictives, puis tests e2e sur les 5 parcours critiques (créer → publier → vendre → scanner → partenaire).

**Aucune modification n'a été apportée au code dans le cadre de cet audit.**

---

*Fin du rapport forensique INVORA V2.*
