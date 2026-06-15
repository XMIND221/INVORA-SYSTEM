# Phase 13A — Expo Mobile Companion

## Emplacement

`apps/mobile/` — isolé du projet Vite (`src/`), sans modifier les dépendances Web.

## Stack

- Expo SDK 54 + Expo Router 6 (compatible Expo Go iOS)
- React Native 0.81
- Supabase JS + Secure Store (session)
- TanStack Query
- expo-camera (scan QR)
- Types : `src/types/*` via alias `@invora-types`

## Commandes

```bash
cd apps/mobile && npm install && npx expo install
npx expo start
# ou depuis la racine :
npm run mobile
```

## Validation checklist

1. `npx expo start` — QR + URL visibles
2. Expo Go → ouvrir l’app
3. Connexion (compte Web existant)
4. Onglet Expériences — liste organisateur
5. Wallet — accès + QR détail
6. Scanner — permission caméra + scan (si rôle scanner)
7. `npm run dev` à la racine — Web inchangé

## Limites 13A

- Pas de création d’expérience (Web uniquement)
- Détail expérience en lecture seule
- Scanner dépend du RPC / rôles événement
- Notifications push : structure prévue, non branchée
