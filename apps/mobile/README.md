# INVORA Mobile (Expo Companion)

Application mobile légère — même Supabase que INVORA Web. Ne remplace pas le studio Web.

## Prérequis

- Node 20+
- [Expo Go](https://expo.dev/go) sur iPhone/Android
- Fichier `.env` (voir `.env.example`)

Copiez les clés depuis la racine du monorepo (`.env` Web) :

```env
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_APP_URL=http://localhost:8080
```

## Installation

**Important :** toutes les commandes Expo se lancent dans `apps/mobile`, pas à la racine du repo Web.

```bash
cd apps\mobile
copy .env.example .env
npm install
npx expo install
```

Ou depuis la racine (Windows) :

```bash
npm run mobile:setup
```

Ne pas lancer `npx expo install` à la racine `INVORA SYSTEM` : npm proposerait d’installer Expo 56 globalement (mauvais dossier).

## Lancer (QR Expo Go)

```bash
cd apps\mobile
npx expo start
```

À la question `Ok to proceed? (y)` tapez uniquement **`y`** puis Entrée.

Le terminal affiche le **QR code** et l’URL locale (`exp://…`). Scannez avec Expo Go.

Depuis la racine :

```bash
npm run mobile
```

## Expo Go : « Request timed out » (`exp://192.168.x.x:8081`)

Le téléphone ne joint pas le PC en **LAN**. Essayez dans l’ordre :

### 1. Mode tunnel + token ngrok (si `ngrok tunnel took too long`)

Sans compte ngrok, le tunnel Expo **échoue souvent** sur Windows.

1. Compte gratuit : https://ngrok.com  
2. Token : https://dashboard.ngrok.com/get-started/your-authtoken  
3. Une fois :

```cmd
ngrok config add-authtoken VOTRE_TOKEN
```

Ou dans `apps\mobile\.env` : `NGROK_AUTHTOKEN=VOTRE_TOKEN`

4. Puis :

```cmd
cd apps\mobile
npm install
npm run start:tunnel:ps1
```

Ou à la racine : `npm run mobile:tunnel:ps1`

Attendre **30–60 s** avant de rescanner le QR.

### 2. Mode LAN (recommandé si tunnel impossible)

```cmd
npm run mobile:firewall
```
(PowerShell **en administrateur** — autorise les ports 8081/8082)

Puis :

```cmd
npm run mobile:lan
```

Rescannez le QR (`exp://192.168.x.x:8081`). iPhone et PC sur le **même Wi‑Fi**, VPN désactivé.

### 3. Vérifier que Metro tourne

Le terminal doit afficher **Metro waiting on…** sans erreur. Laissez-le ouvert pendant le test sur l’iPhone.

### 4. Même Wi‑Fi

- iPhone et PC sur le **même réseau** (pas « invité », pas 4G seule sur le téléphone).
- Désactiver **VPN** sur PC et iPhone.

### 5. IP du PC

```cmd
ipconfig
```

L’IPv4 Wi‑Fi doit correspondre à celle du QR (ex. `192.168.1.4`). Si l’IP a changé, relancez `npm run mobile:lan` et rescannez.

### 6. Déjà lancé en LAN

Dans le terminal Expo, touche **`s`** → basculer le mode de connexion (LAN / tunnel).

## Parcours

| Route | Rôle |
|-------|------|
| `/auth/login` | Connexion (Secure Store) |
| `/auth/register` | Inscription |
| `/(tabs)/accueil` | Dashboard + raccourcis |
| `/(tabs)/evenements` | Liste expériences |
| `/(tabs)/evenements/[id]` | Détail |
| `/(tabs)/wallet` | Accès & billets |
| `/(tabs)/wallet/[id]` | QR pass |
| `/(tabs)/scanner` | Caméra + `validate_access_scan` |
| `/(tabs)/parametres` | Profil + déconnexion |

## Types partagés

Les types métier sont importés depuis `../../src/types/` (`@invora-types/*`). Le bundle Web n’est pas modifié.

## Scanner

Utilise le RPC `validate_access_scan` (même moteur que le Web). Nécessite un contexte scanner (`get_scanner_session_context`) ou saisie manuelle.

## Notifications

Non implémentées en 13A — hook Supabase / edge `notification-dispatch` prêt côté backend.
