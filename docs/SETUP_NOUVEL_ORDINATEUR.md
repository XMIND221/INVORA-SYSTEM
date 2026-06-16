# INVORA — Reprise sur un nouvel ordinateur

> Généré pour changement de machine. Le code source est sur GitHub ; les secrets restent locaux.

## 1. Prérequis

| Outil | Version min | Vérifier |
|-------|-------------|----------|
| Node.js | 20 LTS | `node -v` |
| Git | 2.x | `git --version` |
| npm | 10+ | `npm -v` |
| Supabase CLI | optionnel | `npx supabase --version` |
| Expo Go (téléphone) | dernière | App Store / Play Store |

## 2. Cloner le dépôt sur le Bureau (CMD Windows)

**Option A — une seule commande (recommandé)**

Téléchargez d’abord uniquement le fichier `CLONE-SUR-BUREAU.cmd` depuis GitHub, ou ouvrez **cmd** et :

```cmd
cd %USERPROFILE%\Desktop
git clone https://github.com/XMIND221/INVORA-SYSTEM.git "INVORA SYSTEM"
cd "INVORA SYSTEM"
SETUP-NOUVEL-PC.cmd
```

**Option B — tout en manuel**

```cmd
cd %USERPROFILE%\Desktop
git clone https://github.com/XMIND221/INVORA-SYSTEM.git "INVORA SYSTEM"
cd "INVORA SYSTEM"
git checkout master
git pull origin master
SETUP-NOUVEL-PC.cmd
```

Le dossier final sur le Bureau :

```
C:\Users\VOTRE_NOM\Desktop\INVORA SYSTEM\
```

## 3. Variables d'environnement (OBLIGATOIRE — non versionnées)

### Web (racine)

```bash
cp .env.example .env
```

Remplir dans `.env` :
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

(Copier depuis Supabase Dashboard → Project Settings → API, ou depuis l’ancien PC.)

### Mobile

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Remplir :
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_APP_URL` (URL publique web INVORA)

Sync automatique depuis le `.env` racine :

```bash
npm run mobile:sync-env
```

## 4. Installer les dépendances

```bash
npm install
npm run mobile:install
```

Ou setup complet :

```bash
npm run mobile:setup
```

## 5. Lancer le Web

```bash
npm run dev
```

→ Ouvre Vite (souvent `http://localhost:5173` ou port indiqué).

## 6. Lancer le Mobile (Expo)

**Windows — scripts racine :**

```cmd
0-INSTALLER-EXPO.cmd
2-DEMARRER-EXPO.cmd
```

**Ou npm :**

```bash
npm run mobile          # LAN
npm run mobile:tunnel   # Tunnel (iPhone hors réseau)
```

Voir aussi : `EXPO_MOBILE_CMD.md`, `IOS-EXPO-SANS-NGROK.md`.

## 7. Migrations Supabase (base distante)

Si le projet Supabase est déjà lié :

```bash
npx supabase login
npx supabase link --project-ref njucvyxucacgiztaczkn
npx supabase db push
```

Migrations dans `supabase/migrations/` (ordre chronologique, jusqu’à `20250612000003`).

Seeds style kits (optionnel) :

```bash
node scripts/sync-style-kits-to-supabase.mjs
```

## 8. OneDrive vs clone Git

Si tu utilisais le dossier OneDrive `Desktop\INVORA SYSTEM`, **préfère un clone Git propre** sur le nouvel PC pour éviter les conflits de sync.

Sur l’ancien PC : vérifie que tout est pushé (`git status` clean, `git log origin/master..HEAD` vide).

## 9. Checklist reprise

- [ ] `git pull` → dernier commit visible
- [ ] `.env` web + `apps/mobile/.env` remplis
- [ ] `npm install` OK
- [ ] `npm run dev` → app web charge
- [ ] `npm run mobile` → QR Expo visible
- [ ] Connexion auth Supabase OK
- [ ] `supabase db push` si nouvelles migrations

## 10. Dépôt distant

- **GitHub :** https://github.com/XMIND221/INVORA-SYSTEM.git
- **Branche :** `master`

## 11. Fichiers jamais commités (à recréer)

- `.env`, `.env.local`, `apps/mobile/.env`
- `node_modules/`
- Clés ngrok locales (`NGROK_AUTHTOKEN` dans `.env` mobile)
