# PHASE 20 — Wallet Production Complet (Mobile)

**Date :** 1 juin 2026  
**Périmètre :** `apps/mobile/app/(tabs)/wallet/`

---

## Objectif

Wallet = portefeuille numérique de production : invitations INVITER, billets VENDRE, QR, historique, filtres, recherche, mode hors ligne.

---

## Écrans

| Route | Rôle |
|-------|------|
| `wallet/` | Dashboard KPIs, recherche, filtres, liste paginée, historique preview |
| `wallet/[id]` | Détail pass, QR, actions, historique d'utilisation |
| `wallet/history` | Historique chronologique complet |

---

## Fonctionnalités

### Dashboard
- Accès actifs, billets, invitations, expirés, utilisés, dernière activité
- Source : `get_wallet_access_analytics` + liste locale

### Recherche & filtres
- Recherche instantanée (client + RPC `search_user_wallet_accesses` si ≥ 2 caractères)
- Filtres : Tout, Billets, Invitations, Actifs, À venir, Utilisés, Expirés

### Carte premium
- Couverture événement, nom, date, type, statut FR, QR, référence, organisateur

### Détail accès
- QR toujours affiché (`qrCode` → `accessCode` → `accessId`)
- Actions : Partager, Calendrier, Copier référence, Télécharger QR
- Historique d'utilisation par pass

### Hors ligne
- Cache AsyncStorage (`wallet-cache.service.ts`) après chaque sync
- Banner « Disponible hors connexion »
- Détail lit le cache si réseau indisponible

### Notifications (structure)
- `WALLET_NOTIFICATION_PREFS` — prêt pour push futures

---

## Services

| Fichier | Rôle |
|---------|------|
| `wallet.service.ts` | Liste, recherche, analytics, historique, claim, enrichissement metadata |
| `wallet-cache.service.ts` | Persistance offline QR + passes |
| `lib/wallet-engine.ts` | Filtres, historique, dashboard, notifications |

---

## Hooks

- `useWalletWithOfflineFallback` — liste + fallback cache
- `useWalletSearch` — recherche serveur debouncée via query key
- `useWalletHistory` — timeline complète
- `useWalletAnalytics` — KPIs RPC

---

## Performance

- `FlatList` + pagination client (`WALLET_PAGE_SIZE = 20`)
- `placeholderData` React Query pour transitions fluides
- Pas de rechargement complet sur filtre/recherche (slice mémoire)

---

## Erreurs utilisateur

Messages via `formatUserError('wallet')` — jamais PGRST/RPC/SQL exposés.

---

## Test iPhone

1. Ouvrir Wallet
2. Voir dashboard + passes
3. Rechercher / filtrer
4. Ouvrir un accès → QR + actions
5. Historique → Voir tout
6. Mode avion → passes synchronisés restent visibles

```bash
cd apps/mobile
npx expo start
```

**Prérequis :** `npx supabase db push` (RPCs wallet Phase 11B/17).
