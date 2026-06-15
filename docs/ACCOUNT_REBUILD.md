# ACCOUNT REBUILD — Phase 5

**Date :** 2025-06-10

---

## Avant

- `compte.tsx` monolithique — long scroll
- Identité + passeport + profil + espaces + sécurité + finance mélangés
- Erreur bloquante si RPC identity échoue

## Après

### Hub (`compte/index.tsx`)

Menu 5 sections — écran dédié chacune :

| Section | Route | Contenu |
|---------|-------|---------|
| Mon identité | `compte/identite` | InvoraIdentityCard · QR |
| Mon activité | `compte/activite` | Passeport · espaces |
| Profil public | `compte/profil-public` | PublicProfileEditor |
| Sécurité | `compte/securite` | Session · déconnexion |
| Préférences | `compte/preferences` | Scanner · version |

### Structure

```
app/(tabs)/compte/
  _layout.tsx
  index.tsx
  identite.tsx
  activite.tsx
  profil-public.tsx
  securite.tsx
  preferences.tsx
```

**Supprimé :** `compte.tsx` (monolithe)

---

## Critère

> Chaque section = 1 objectif · pas de scroll vertical long.
