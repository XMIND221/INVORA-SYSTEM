# Audit Git complet — Cursor Web / Cloud vs problèmes actuels

**Date :** 2026-06-01  
**Dépôt :** `https://github.com/XMIND221/INVORA-SYSTEM.git`  
**État :** lecture seule — **aucune restauration effectuée**, **aucun commit créé**

Données brutes : `docs/GIT_AUDIT_RAW.txt`, `docs/GIT_AUDIT_FOCUS.txt`, `docs/GIT_AUDIT_DIFFS.txt`

---

## 1. Branche actuelle

| Élément | Valeur |
|---------|--------|
| **Branche** | `master` |
| **Remote** | `origin/master` |
| **Avance locale** | **0 commit** (`master..HEAD` vide) |
| **Dernier commit** | `b73ac6d` — 2026-06-02 — `docs: phase 10-11F guides, tests, and notification cron setup` |
| **Working tree** | **79 fichiers modifiés** (tracked) + **~100+ fichiers non suivis** (untracked) |

**Conclusion immédiate :** tout le travail récent Cursor Web / Cloud est **non commité**. Il n’existe **aucun commit Git** à annuler pour revenir à l’état d’avant Cursor Web.

---

## 2. Comparaison locale vs `master`

```
git log master..HEAD     → (vide)
git diff master...HEAD   → (vide)
git status               → 79 M/D + nombreux ??
```

La branche locale **est** `master` au même point que `origin/master`. Les différences sont uniquement dans le **working directory** (modifications non stagées / non commitées).

### Volume des changements non commités (tracked)

```
79 files changed, 2452 insertions(+), 2132 deletions(-)
```

---

## 3. « Commits » depuis Cursor Web — réalité Git

| # | Commit | Date | Lien Cursor Web ? |
|---|--------|------|-------------------|
| — | *(aucun)* | — | Le travail Cursor Web/Cloud **n’a pas été commité** |

Historique Git existant (déjà sur `master` / `origin`) :

| Commit | Message | Pertinence |
|--------|---------|------------|
| `b73ac6d` | docs: phase 10-11F | Pré-Cursor session actuelle |
| `bf187ae` | feat(app): wire Supabase production engines | Wallet RPC déjà câblé côté Web |
| `d5caa61` | feat(supabase): production engines phases 10-11F | Migrations backend |
| `dc53df5` | fix: align invitation and RPC services | Services |
| `c9da443` | chore: regenerate Supabase types | Types |
| `576a558` | feat: INVORA engines phases 2-9 | **Inclut migration `20250601000006_wallet_access_engine.sql`** |
| `996fdd9` | first commit | Initial |

**Les problèmes Wallet mobile ne viennent pas d’un nouveau commit Git** — ils viennent du **code non commité** (`apps/mobile/`) et/ou de l’**infra Supabase cloud** non alignée avec le repo.

---

## 4. Fichiers modifiés par le travail Cursor (non commité)

### 4A — Nouveau (untracked) — Phase 13A Mobile Expo

```
apps/mobile/**          (46 fichiers — app companion complète)
scripts/sync-mobile-env.mjs, probe-wallet-rpc-anon.mjs, verify-mobile-wallet-rpc.mjs
scripts/expo-*.ps1, *-EXPO*.cmd
PHASE13A_MOBILE_COMPANION.md, docs/MOBILE_*.md
```

Fichiers critiques pour les problèmes signalés :

| Fichier | Zone |
|---------|------|
| `apps/mobile/app/(tabs)/wallet/index.tsx` | Wallet |
| `apps/mobile/app/(tabs)/evenements/index.tsx` | Expériences |
| `apps/mobile/app/(tabs)/scanner.tsx` | Scanner |
| `apps/mobile/app/auth/login.tsx` | Auth |
| `apps/mobile/services/wallet.service.ts` | Wallet RPC |
| `apps/mobile/services/events.service.ts` | Expériences |
| `apps/mobile/lib/query-error.ts` | Fix affichage erreur (post-audit) |

### 4B — Modifiés (tracked, non commités) — Phase 12C–12D Web

| Fichier | Δ | Impact potentiel |
|---------|---|------------------|
| `src/services/access.service.ts` | −41 / +5 | Supprime fusion mock inviter → wallet 100 % RPC |
| `src/services/events.service.ts` | +151 / −54 | Refonte requêtes expériences Web |
| `src/hooks/useWalletAccesses.ts` | +24 / −15 | Timeouts / auth ready |
| `src/hooks/useOrganizerEvents.ts` | +12 / −9 | Idem |
| `src/contexts/AuthProvider.tsx` | +37 / −20 | Timeout session 10s, chargement profil async |
| `src/supabase/auth.ts` | +13 / −2 | Auth Web |
| `src/hooks/useScannerData.ts` | useTimedQuery | Scanner Web |
| `src/pages/lovable/ScannerPage.tsx` | modifications | Scanner Web |
| `src/store/access.store.ts` | **supprimé** | Plus de fallback mock wallet |
| `src/store/inviter.store.ts` | **supprimé** | Plus de fallback mock inviter |
| `supabase/migrations/20250601000011_*.sql` | +4 / −2 | gen_random_uuid (alignement local) |
| `package.json` | +19 | Scripts mobile / supabase |

### 4C — Migration non suivie (untracked)

```
supabase/migrations/20250601000018_fix_create_experience_gen_random.sql
```

---

## 5. Les problèmes viennent-ils de ces changements ?

### Wallet (mobile)

| Symptôme | Cause | Lié Cursor Web ? | Rollback Git utile ? |
|----------|-------|------------------|----------------------|
| Mot **« Erreur »** au lieu du message Supabase | Bug UI `instanceof Error` dans `apps/mobile/.../wallet/index.tsx` | **Oui** — code Phase 13A non commité | Non — supprimer `apps/mobile` détruirait l’app ; **fix ciblé** `formatQueryError` déjà appliqué |
| **PGRST202** — RPC `list_user_wallet_accesses` introuvable | Migration `20250601000006` **non appliquée sur Supabase cloud** | **Partiellement** — le repo contient la migration depuis `576a558` ; Cursor n’a pas poussé la DB | **Non** — `git checkout` ne crée pas la RPC sur cloud |
| Liste wallet vide avec RPC OK | Compte sans accès / RLS | Non | Non |

**Verdict Wallet :** le bug d’affichage **oui** (code mobile Cursor). L’échec fonctionnel **non** (dérive infra cloud, pas régression Git).

### Expériences (mobile)

| Symptôme | Cause | Lié Cursor Web ? |
|----------|-------|------------------|
| **« Erreur »** générique | Même bug UI que Wallet dans `evenements/index.tsx` | **Oui** — fix `formatQueryError` appliqué |
| Liste vide / erreur réseau | `events.service.ts` mobile + RLS ; session requise | Code mobile nouveau ; infra si table OK |

**Verdict Expériences :** bug d’affichage **oui** ; pas de preuve qu’un rollback Web corrigerait le mobile (code isolé dans `apps/mobile/`).

### Scanner (mobile)

| Symptôme | Cause | Lié Cursor Web ? |
|----------|-------|------------------|
| Scan → statut UNKNOWN générique | `catch` silencieux dans `scanner.tsx` (ligne 42–54) | **Oui** — choix UX Phase 13A, pas lié aux commits Git |
| Pas d’événement actif | `useScannerSession` dépend d’une session scanner | Nouveau code mobile |

**Verdict Scanner :** introduit par **nouveau code mobile non commité** ; changements Web scanner (`useTimedQuery`) sont **indépendants**.

### Auth (mobile + web)

| Symptôme | Cause | Lié Cursor Web ? |
|----------|-------|------------------|
| `Invalid login credentials` (script test) | Mot de passe `invoratest@1.com` inconnu / compte absent | **Non** — données Auth Supabase, pas Git |
| Session lente Web | `AuthProvider` timeout 10s (amélioration) | Changement non commité **positif** |

**Verdict Auth :** pas de régression Git identifiée ; problèmes = credentials / config `.env`.

### Web Wallet (contexte)

Le commit `bf187ae` et le working tree appellent déjà `list_user_wallet_accesses`.  
Le changement non commité `access.service.ts` (Phase 12C) **retire les mocks** qui masquaient l’absence de RPC :

- **Avant (HEAD commité)** : mock inviter fusionné → wallet pouvait sembler fonctionner sans RPC
- **Après (working tree)** : erreur RPC visible immédiatement

→ Ce n’est pas une **régression** mais une **exposition** d’un problème infra préexistant.

---

## 6. Commits / groupes suspects (à traiter comme « changements », pas commits)

Puisqu’il n’y a **pas de commits Cursor**, les « suspects » sont des **lots de fichiers non commités** :

| ID | Lot | Risque | Recommandation |
|----|-----|--------|----------------|
| **S1** | `apps/mobile/**` | Bug UI erreurs ; app nouvelle | **Garder** + conserver fix `query-error.ts` |
| **S2** | `src/services/access.service.ts` + suppression stores mock | Expose erreurs RPC réelles | **Garder** (alignement produit Phase 12C) |
| **S3** | `src/services/events.service.ts` | Refonte Web expériences | **Garder** sauf si Web expériences cassé — tester Web d’abord |
| **S4** | `src/contexts/AuthProvider.tsx` | Amélioration stabilité | **Garder** |
| **S5** | Infra Supabase cloud | RPC wallet absente (PGRST202) | **`npm run supabase:db:push`** — hors Git |

**Aucun lot ne justifie un rollback Git complet.**

---

## 7. Recommandations de restauration (en attente de votre validation)

### ❌ Non recommandé

| Action | Pourquoi |
|--------|----------|
| `git reset --hard origin/master` | Supprime 79 fichiers modifiés + ne touche pas `apps/mobile` (untracked reste ou part avec clean) — **perte massive** |
| Supprimer `apps/mobile/` | Détruit Phase 13A entière |
| Restaurer `access.service.ts` + stores mock | **Masque** l’absence de RPC ; contredit Phase 12C « wallet réel » |
| Rollback commits `master` | **0 commit** Cursor à annuler ; casserait phases 2–11 déjà poussées |

### ✅ Recommandé (sans toucher au métier)

| Priorité | Action | Fichiers |
|----------|--------|----------|
| **P0** | Pousser migrations wallet sur Supabase cloud | `20250601000006`, `20250601000012` |
| **P1** | Conserver fix affichage erreurs mobile | `apps/mobile/lib/query-error.ts`, `wallet/index.tsx`, `evenements/index.tsx` |
| **P2** | Vérifier mot de passe `invoratest@1.com` dans Dashboard Auth | Hors Git |
| **P3** | `npm run mobile:sync-env` | `apps/mobile/.env` |
| **P4** | Scanner mobile : afficher erreur réelle dans `catch` (optionnel, future validation) | `apps/mobile/app/(tabs)/scanner.tsx` |

### Restauration sélective — seulement si vous validez et **uniquement si le Web est cassé**

```bash
# Exemple : annuler UNIQUEMENT la refonte events Web (si régression confirmée sur localhost:8080)
git checkout HEAD -- src/services/events.service.ts
git checkout HEAD -- src/hooks/useOrganizerEvents.ts
```

```bash
# Exemple : annuler AuthProvider Web (si blocage login Web après test)
git checkout HEAD -- src/contexts/AuthProvider.tsx src/supabase/auth.ts
```

**Ne pas exécuter sans votre accord explicite.**

---

## 8. Synthèse exécutive

| Question | Réponse |
|----------|---------|
| Branche actuelle ? | **`master`** (= `origin/master`) |
| Commits Cursor Web ajoutés ? | **Aucun** — tout est non commité |
| Problèmes causés par commits Git ? | **Non** |
| Problèmes causés par code Cursor non commité ? | **Partiellement** — bug UI « Erreur » (Wallet/Expériences) ; Scanner catch générique |
| Problème principal Wallet fonctionnel ? | **Infra** — RPC absente sur cloud (PGRST202), migration présente dans le repo depuis `576a558` |
| Rollback Git résout-il les problèmes ? | **Non** |
| Action prioritaire ? | **`supabase db push`** + garder fix `formatQueryError` |

---

## 9. Prochaine étape — validation requise

Indiquez ce que vous souhaitez que j’exécute :

1. **Rien côté Git** — seulement pousser les migrations Supabase (infra)
2. **Restauration sélective Web** — précisez quels fichiers (ex. `events.service.ts` seulement)
3. **Amélioration Scanner mobile** — afficher erreur Supabase réelle (hors scope rollback)
4. **Commit manuel plus tard** — quand vous validerez l’ensemble des changements

**Aucune restauration ne sera lancée sans votre validation.**
