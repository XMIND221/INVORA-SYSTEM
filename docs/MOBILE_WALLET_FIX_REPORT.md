# Rapport — Correction erreurs Wallet & Expériences (Expo mobile)

**Date :** 2026-06-01  
**Projet Supabase :** `njucvyxucacgiztaczkn` → `https://njucvyxucacgiztaczkn.supabase.co`  
**Compte test demandé :** `invoratest@1.com`

---

## 1. Erreur exacte retournée par Supabase

### Wallet (`list_user_wallet_accesses`)

| Champ | Valeur |
|-------|--------|
| **code** | `PGRST202` |
| **message** | `Could not find the function public.list_user_wallet_accesses(p_user_id) in the schema cache` |
| **details** | `Searched for the function public.list_user_wallet_accesses with parameter p_user_id or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.` |
| **hint** | `Perhaps you meant to call the function public.list_public_ticket_types` |

**Cause :** la migration wallet (`20250601000006_wallet_access_engine.sql`) n’est **pas appliquée** sur le projet distant. La RPC n’existe pas côté Supabase cloud.

Vérification : `node scripts/probe-wallet-rpc-anon.mjs`

### Expériences (`events`)

Sans session JWT, la table répond (RLS bloque les lignes, pas la table).  
Avec un utilisateur connecté organisateur, la requête mobile est :

```sql
SELECT *, event_metrics(*) FROM events WHERE organizer_id = :userId
```

Les policies RLS existent dans `20250601000001_remaining_tables.sql` (`events_select`, `events_insert_organizer`, etc.).  
**Test RLS complet bloqué** : connexion script `invoratest@1.com` / `InvoraTest2026!` → `Invalid login credentials` (mot de passe inconnu ou compte sur un autre projet).

### Connexion test `invoratest@1.com`

| Champ | Valeur |
|-------|--------|
| **message** | `Invalid login credentials` |

Le script ne peut pas valider Wallet/Events en session sans le mot de passe réel du compte Web.

---

## 2. Fichiers concernés

| Fichier | Rôle |
|---------|------|
| `apps/mobile/app/(tabs)/wallet/index.tsx` | Affichage erreur Wallet — **corrigé** |
| `apps/mobile/app/(tabs)/evenements/index.tsx` | Affichage erreur Expériences — **corrigé** |
| `apps/mobile/lib/query-error.ts` | Helper `formatQueryError()` — **nouveau** |
| `apps/mobile/services/wallet.service.ts` | Appelle `list_user_wallet_accesses` (inchangé) |
| `apps/mobile/services/events.service.ts` | SELECT `events` (inchangé) |
| `supabase/migrations/20250601000006_wallet_access_engine.sql` | Définit la RPC manquante sur cloud |
| `scripts/probe-wallet-rpc-anon.mjs` | Sonde RPC sans JWT |
| `scripts/verify-mobile-wallet-rpc.mjs` | Vérification complète (auth + RPC + RLS) |

**Non modifiés** (conformément à la consigne) : routes, design, autres écrans.

---

## 3. Correction appliquée

### Bug UI (cause du mot « Erreur »)

Avant :

```tsx
error instanceof Error ? error.message : 'Erreur'
```

Les erreurs Supabase sont des `PostgrestError` (`{ message, code, details, hint }`), pas des `instanceof Error`.

Après :

```tsx
formatQueryError(error)
```

Le helper extrait `message`, `code`, `details` et `hint` pour tout objet d’erreur PostgREST / React Query.

### Résultat attendu sur l’iPhone (Wallet)

Au lieu de **« Erreur »**, l’écran affichera par exemple :

```
Could not find the function public.list_user_wallet_accesses(p_user_id) in the schema cache — code=PGRST202 — details=Searched for the function...
```

### Action infra requise (hors patch mobile)

Pour que le Wallet **fonctionne** (pas seulement afficher la bonne erreur) :

```bash
# Sur le PC, avec Supabase CLI lié au projet njucvyxucacgiztaczkn
npm run supabase:db:push
```

Ou appliquer manuellement dans le SQL Editor Supabase le contenu de :

- `supabase/migrations/20250601000006_wallet_access_engine.sql`
- `supabase/migrations/20250601000012_ticketing_wallet_engine.sql` (enrichit la vue wallet)

Puis **recharger le schema cache** (Dashboard → Settings → API → Reload, ou attendre ~1 min).

---

## 4. Vérifications effectuées

| Check | Résultat |
|-------|----------|
| RPC `list_user_wallet_accesses` sur cloud | **ABSENTE** (PGRST202) |
| Migrations wallet appliquées | **NON** (RPC introuvable après `npm run supabase:db:push` silencieux) |
| `SUPABASE_SERVICE_ROLE_KEY` dans `.env` | **Absent** — vérif admin limitée |
| Connexion `invoratest@1.com` | **Échec** — `Invalid login credentials` |
| Table `events` joignable (anon) | OK (sans lignes sans JWT) |
| Policies RLS `events` | Présentes dans les migrations locales |

JSON machine : `docs/MOBILE_WALLET_FIX_REPORT.json`

---

## 5. Capture du résultat final

Simulation de l’écran Wallet après correction (message Supabase réel visible) :

![Résultat Wallet après correction](../assets/mobile-wallet-error-fix.png)

**Sur Expo Go :** reconnectez-vous avec `invoratest@1.com`, onglet **Wallet** → le message rouge doit afficher le texte PGRST202 ci-dessus (tant que la migration n’est pas poussée). Après `db push`, la liste doit se charger ou afficher une autre erreur explicite (ex. permission, pas « Erreur »).

---

## 6. Commandes de re-test

```bash
cd "C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM"
npm run mobile:sync-env
node scripts/probe-wallet-rpc-anon.mjs
node scripts/verify-mobile-wallet-rpc.mjs invoratest@1.com "VOTRE_MOT_DE_PASSE"
```

Relancer Expo (`2-DEMARRER-EXPO.cmd`), se connecter, ouvrir **Wallet** et **Expériences**.
