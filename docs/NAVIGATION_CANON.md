# NAVIGATION CANON — Phase 8.97

**Date** : 11 juin 2026

---

## Onglets définitifs

```
Accueil · Mother Cards · Accès · Compte
```

| Onglet | Mission |
|--------|---------|
| **Accueil** | Tableau de bord rapide |
| **Mother Cards** | Gestion événements (100 %) |
| **Accès** | Invitations, billets, passes |
| **Compte** | Identité INVORA |

---

## Visibilité Mother Cards

L'onglet apparaît si :

- Rôle `organisateur` ou `admin`, **ou**
- Permission backend `events.view|create|manage`, **ou**
- Au moins 1 événement organisateur (`useResolvedNavigation`)

---

## Fichiers

- `lib/navigation-engine.ts` — `CANONICAL_TABS`
- `hooks/useResolvedNavigation.ts` — injection dynamique
- `components/BottomNav.tsx` · `app/(tabs)/_layout.tsx`

---

## Verdict

**PASS**
