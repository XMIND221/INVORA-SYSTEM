# INVORA — Tester sur téléphone avec ngrok

## Prérequis

- [ngrok](https://ngrok.com/download) installé et connecté : `ngrok config add-authtoken VOTRE_TOKEN`
- Fichier `.env` à la racine avec `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`
- PC et téléphone sur Internet (le téléphone peut être en 4G)

## Démarrage rapide

**Terminal 1 — application**

```bash
npm run dev
```

Notez le port affiché (souvent `http://localhost:8080` ou `8081`).

**Terminal 2 — tunnel**

```powershell
npm run tunnel
# ou si Vite est sur 8081 :
npm run tunnel:8081
```

Copiez l’URL **Forwarding** `https://xxxx.ngrok-free.app` (ou `.ngrok-free.dev`).

**Sur le téléphone** : ouvrez cette URL dans Chrome/Safari.

> Au premier chargement, ngrok peut afficher un écran « Visit Site » — appuyez sur **Visit Site**.

## Erreur « endpoint is already online » (ERR_NGROK_334)

Un tunnel tourne **déjà** (autre terminal ngrok).

1. **Ne relancez pas ngrok** — sur le téléphone ouvrez :  
   `https://retention-imprudent-whisking.ngrok-free.dev`
2. Gardez `npm run dev` actif sur le **même port** que le tunnel (ex. 8081).
3. Sinon : `Ctrl+C` dans l’ancien terminal ngrok, puis `npm run tunnel:8081`.
4. Ou URL aléatoire : `npm run tunnel:8081:random`

## Domaine ngrok fixe (optionnel)

Si vous avez un domaine réservé (ex. `retention-imprudent-whisking.ngrok-free.dev`) :

```powershell
$env:NGROK_DOMAIN = "retention-imprudent-whisking.ngrok-free.dev"
npm run tunnel
```

Ou dans `.env` (local uniquement, ne pas commiter de secret ngrok) :

```
NGROK_DOMAIN=retention-imprudent-whisking.ngrok-free.dev
```

## Supabase Auth (connexion depuis le téléphone)

Sans cette étape, `/auth` peut échouer après login.

1. [Supabase Dashboard](https://supabase.com/dashboard) → projet **invora**
2. **Authentication** → **URL Configuration**
3. **Site URL** : votre URL ngrok `https://xxxx.ngrok-free.dev` (temporaire pour les tests)
4. **Redirect URLs** — ajoutez :
   - `https://xxxx.ngrok-free.dev/**`
   - `http://localhost:8080/**`
   - `http://localhost:8081/**`

Remplacez `xxxx` par votre sous-domaine réel à chaque nouvelle session ngrok (sauf domaine fixe).

## Scanner / caméra QR

- HTTPS ngrok permet d’utiliser la caméra sur mobile (contrairement à `http://` en local).
- Scanner : `https://xxxx.ngrok-free.dev/scanner?event=UUID_EVENEMENT`

## Dépannage

| Problème | Solution |
|----------|----------|
| Page blanche / blocked host | Vite autorise déjà `.ngrok-free.dev` et `.ngrok.io` dans `vite.config.ts` |
| 502 Bad Gateway | Vérifiez que `npm run dev` tourne sur le **même port** que le tunnel |
| Auth redirect error | Ajoutez l’URL ngrok dans Supabase Redirect URLs |
| Changement d’URL à chaque fois | Utilisez un domaine ngrok réservé (`NGROK_DOMAIN`) |
| Bouton ngrok « Visit Site » | Normal en gratuit ; un clic suffit |

## Scripts npm

| Commande | Rôle |
|----------|------|
| `npm run dev` | Serveur Vite (`host: true`, accessible au tunnel) |
| `npm run tunnel` | Lance `scripts/ngrok-mobile.ps1` vers le port 8080 |
| `npm run tunnel:8081` | Tunnel vers le port 8081 |
| `npm run tunnel:random` | URL ngrok aléatoire (évite ERR_NGROK_334) |
| `npm run dev:mobile` | Affiche les instructions (dev + tunnel dans 2 terminaux) |
