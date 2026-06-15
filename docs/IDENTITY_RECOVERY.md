# IDENTITY RECOVERY — Phase 5

**Date :** 2025-06-10

---

## Erreur corrigée

**Avant :** `ErrorState` « Impossible de charger votre identité INVORA » — écran bloquant.

**Après :** L'utilisateur **voit toujours** son identité.

---

## Mécanisme

### `lib/identity-cache.ts`

1. `readCachedIdentity` — AsyncStorage
2. `buildLocalIdentityFallback` — INVORA ID généré localement (`INV-{userId}`)
3. `writeCachedIdentity` — persistance après succès RPC

### `hooks/useUniversalProfile.ts`

```
loadProfileWithFallback:
  1. Cache local
  2. ensureInvoraId + fetchUniversalProfile (RPC)
  3. Fallback local + cache
```

- **Retry :** 2 tentatives, backoff exponentiel
- **isOffline :** true si RPC fail mais profil affiché
- **profile :** jamais undefined si userId présent

---

## UX

| Écran | Comportement |
|-------|--------------|
| `compte/index` | ID visible + bannière sync si offline |
| `compte/identite` | Carte identité + bannière hors ligne |
| Erreur bloquante | **Supprimée** |

---

## Hors scope (pas de nouvelle RPC)

- Sync différée = retry + cache existants
- Pas de nouvelle table
