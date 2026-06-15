# MOBILE INVORA AUDIT — Expo Companion

Date : 2026-06-06  
Projet : `C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM\apps\mobile`  
Réf. Web : `C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM\src\`  
Supabase : `njucvyxucacgiztaczkn` (`https://njucvyxucacgiztaczkn.supabase.co`)

---

## 1. Pages mobiles existantes

| Route Expo | Fichier | Rôle | Connecté Supabase |
|------------|---------|------|-------------------|
| `/` | `app\index.tsx` | Redirect auth / accueil | Session auth |
| `/auth/login` | `app/auth/login.tsx` | Connexion | `auth.signInWithPassword` |
| `/auth/register` | `app/auth/register.tsx` | Inscription | `auth.signUp` |
| `/(tabs)/accueil` | `app/(tabs)/accueil.tsx` | Dashboard | events + wallet |
| `/(tabs)/evenements` | `app/(tabs)/evenements/index.tsx` | Liste expériences | `events` |
| `/(tabs)/evenements/[id]` | `app/(tabs)/evenements/[id].tsx` | Détail expérience (lecture seule) | `events` |
| `/(tabs)/wallet` | `app/(tabs)/wallet/index.tsx` | Liste wallet | RPC wallet |
| `/(tabs)/wallet/[id]` | `app/(tabs)/wallet/[id].tsx` | Détail accès + QR | RPC wallet |
| `/(tabs)/scanner` | `app/(tabs)/scanner.tsx` | Scan QR caméra | RPC scanner |
| `/(tabs)/parametres` | `app/(tabs)/parametres.tsx` | Profil + déconnexion | `profiles` + auth |

**Layouts (non-pages)** : `app/_layout.tsx`, `app/auth/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/evenements/_layout.tsx`, `app/(tabs)/wallet/_layout.tsx`

**Total écrans utilisateur : 10** (+ redirects)

---

## 2. Requêtes Supabase utilisées

### Auth (`services/auth.service.ts`)

| API | Méthode |
|-----|---------|
| `supabase.auth.signInWithPassword` | Connexion |
| `supabase.auth.signUp` | Inscription |
| `supabase.auth.signOut` | Déconnexion |
| `supabase.auth.getSession` | Session initiale |
| `supabase.auth.onAuthStateChange` | Écoute session (`AuthContext`) |

### Table directe

| Table | Opération | Fichier |
|-------|-----------|---------|
| `profiles` | `SELECT *` WHERE `id` | `services/profile.service.ts` |
| `events` | `SELECT *, event_metrics(*)` WHERE `organizer_id` | `services/events.service.ts` |

### RPC

| Fonction | Args | Fichier | Écran |
|----------|------|---------|-------|
| `list_user_wallet_accesses` | `p_user_id` | `services/wallet.service.ts` | Wallet, Accueil |
| `get_scanner_session_context` | `p_event_id` (nullable) | `services/scanner.service.ts` | Scanner |
| `validate_access_scan` | `p_event_id`, `p_pass_reference`, `p_gate_code`, `p_device_id`, `p_ip_address` | `services/scanner.service.ts` | Scanner |

### RPC Web **non** appelées par le mobile

| Fonction | Usage Web |
|----------|-----------|
| `search_user_wallet_accesses` | Recherche wallet |
| `get_wallet_access_analytics` | Analytics wallet |
| `claim_access` | Réclamer invitation |
| `reconcile_user_wallet` | Rattachement invitations/billets |
| `create_experience` | Publication studio |
| `get_scanner_live_stats` | Stats scanner live |
| `get_scanner_history` | Historique scans |
| `search_access_for_scan` | Recherche scanner |
| Toutes RPC INVITER / VENDRE / finance / partenaires | Hubs Web |

---

## 3. Tables / vues touchées

| Objet | Mode d'accès |
|-------|----------------|
| `profiles` | SELECT direct |
| `events` | SELECT direct |
| `event_metrics` | JOIN sur `events` |
| `wallet_access_unified` | Via RPC `list_user_wallet_accesses` (vue) |
| Tables scanner (`scans`, etc.) | Via RPC `validate_access_scan` (indirect) |
| `auth.users` | Via Supabase Auth API |

**Tables Web non lues par mobile** : `invitations`, `tickets`, `ticket_types`, `partners`, `commissions`, `wallet_passes`, `event_roles`, `notifications`, etc.

---

## 4. Fonctionnalités non connectées (UI présente ou prévue, pas branchée)

| Zone | État mobile |
|------|-------------|
| Notifications push | Texte « prévu phase ultérieure » — **aucun code** |
| Wallet — recherche | Absent |
| Wallet — historique | Absent |
| Wallet — analytics | Absent |
| Wallet — claim / reconcile | Absent |
| Scanner — historique / live stats | Absent |
| Scanner — file offline | Absent (Web a queue offline) |
| Scanner — sélection événement | Dépend RPC session (souvent `null` sans rôle scanner) |
| Expériences — hub / actions | Détail lecture seule, pas de navigation INVITER/VENDRE |
| Studio — créer / publier | Absent |
| Design studio | Absent |
| Diffusion / partenaires / médias | Absent |
| Finance organisateur | Absent |
| Billetterie publique / checkout | Absent |
| Pages publiques `/invite`, `/ticket` | Absent |
| Collaborations / partenaires | Absent |
| Paramètres — édition profil | Affichage seul |
| Paramètres — gestion connexion Web | Absent |
| Realtime Supabase | Non configuré |
| Deep links `invora://` | Scheme défini, routes non exploitées |
| Thème / UI Web | Thème sombre mobile ≠ Web clair |

---

## 5. Erreurs connues

| # | Erreur | Statut |
|---|--------|--------|
| E1 | Expo Go SDK 52 vs projet SDK 52, Expo Go iOS = SDK 54 | **Corrigé** → SDK 54 |
| E2 | `npx expo start` à la racine Web | Erreur `expo not installed` — mauvais dossier |
| E3 | Timeout LAN `exp://192.168.x.x` | Pare-feu / Wi‑Fi / isolation AP |
| E4 | `ngrok tunnel took too long` | Tunnel Expo sans token ngrok |
| E5 | Port 8081 vs 8082 | Conflit port → URL iPhone incorrecte |
| E6 | `expo-free-ports.ps1` variable `$pid` | **Corrigé** → `$processId` |
| E7 | Session auth SecureStore 2 Ko | **Corrigé** → AsyncStorage |
| E8 | Web bundling `react-native-web` si touche `w` | Normal — ne pas ouvrir mode Web |
| E9 | Wallet / Expériences affichent **« Erreur »** générique | **Bug UI** — voir §6 |
| E10 | Login sans feedback (avant fix) | **Corrigé** — message rouge inline |
| E11 | Utilisateur attend l’UI Web complète | Comportement attendu — companion ≠ Web |

---

## 6. Pourquoi Wallet affiche « Erreur »

### Cause A — Bug d’affichage (confirmé dans le code)

```tsx
// app/(tabs)/wallet/index.tsx
{error instanceof Error ? error.message : 'Erreur'}
```

Les erreurs Supabase sont des **`PostgrestError`**, pas des `instanceof Error`.  
→ Le message réel est **masqué** et remplacé par le mot **« Erreur »**.

**Même problème** sur `app/(tabs)/evenements/index.tsx`.

### Cause B — Erreurs Supabase probables (sous-jacentes)

| Cause possible | Symptôme RPC |
|----------------|--------------|
| Migrations wallet non poussées (`list_user_wallet_accesses`, vue `wallet_access_unified`) | `42883` function does not exist |
| Clés `.env` manquantes / placeholder | Erreur réseau ou 401 |
| Session JWT non envoyée | `permission denied` |
| Compte organisateur sans passes participant | Liste **vide** (pas « Erreur ») |

### Diagnostic recommandé

1. Sur PC : `npm run mobile:sync-env`
2. Relancer Expo, ouvrir Wallet
3. Regarder le terminal Metro — logs `[PUBLISH]` ou erreur PostgREST
4. Corriger l’UI pour afficher `(error as PostgrestError).message` ou `String(error)`

### Différence avec le Web

Le Web utilise **la même RPC** (`src/services/wallet.service.ts`). Si Wallet fonctionne sur `localhost:8080/mes-acces` mais pas sur mobile → problème **session mobile** ou **affichage erreur masquée**, pas logique métier différente.

---

## 7. Écart de parité avec l’application Web

### Couverture actuelle (estimation)

| Domaine | Web | Mobile | Parité |
|---------|-----|--------|--------|
| Auth login/register | ✅ | ✅ | ~80 % |
| Dashboard accueil | ✅ riche | ✅ simplifié | ~40 % |
| Liste expériences organisateur | ✅ | ✅ | ~50 % |
| Hub expérience | ✅ 4 espaces | ❌ détail seul | ~10 % |
| Studio créer / publier | ✅ | ❌ | 0 % |
| INVITER (guests, distribuer, tarifs) | ✅ | ❌ | 0 % |
| VENDRE (billets, publier) | ✅ | ❌ | 0 % |
| DIFFUSION / médias | ✅ | ❌ | 0 % |
| SCANNER pro | ✅ complet | ✅ basique | ~30 % |
| Wallet | ✅ 5 sous-pages | ✅ liste + QR | ~40 % |
| Finance | ✅ | ❌ | 0 % |
| Partenaires | ✅ | ❌ | 0 % |
| Paramètres | ✅ | ✅ minimal | ~30 % |
| Pages publiques | ✅ | ❌ | 0 % |
| Notifications | ✅ backend | ❌ | 0 % |

**Parité globale estimée : ~15–20 %** (companion volontairement limité — Phase 13A).

### Manques prioritaires pour parité « utile mobile »

1. **Fix erreurs Wallet/Expériences** — afficher message Supabase réel
2. **Wallet** — recherche, historique, claim token
3. **Scanner** — picker événement, historique, stats live
4. **Hub expérience mobile** — raccourcis INVITER / VENDRE / SCANNER par `eventId`
5. **Notifications push** — Expo Notifications + `notification-dispatch`
6. **UI alignée** — couleurs / navigation plus proches du Web
7. **Deep links** — ouvrir wallet / ticket depuis lien
8. **Rôle participant** — wallet si compte n’est pas organisateur

### Hors scope mobile (rester sur Web)

- Studio création complète
- Design studio
- Finance / partenaires avancés
- Checkout billetterie
- Administration migrations

---

## Synthèse exécutive

L’app Expo **`apps/mobile`** est le **companion INVORA Phase 13A** : 10 écrans, 3 RPC métier + 2 tables, même Supabase que le Web. Ce n’est **pas** une copie du site `localhost:8080`.

Le message **« Erreur »** du Wallet est en grande partie un **bug d’affichage** qui cache l’erreur Supabase réelle. La correction immédiate est d’afficher `error.message` pour tous les types d’erreur React Query.

**Prochaine action technique recommandée** : patch `wallet/index.tsx` + `evenements/index.tsx` + vérifier `npm run mobile:sync-env` et migrations wallet sur Supabase cloud.
