# MOTHER CARD DATA AUDIT — Phase 8.97A

**Date** : 11 juin 2026

---

## Tableau sources

| Source | Accueil | Mother Cards | Identique ? | Verdict |
|--------|---------|--------------|-------------|---------|
| Hook | `useOrganizerEvents()` | `useOrganizerEvents()` | ✅ Oui | **PARTIAL** |
| Query key | `['organizer-events', userId]` | `['organizer-events', userId]` | ✅ Oui | **PARTIAL** |
| Service | `getOrganizerEvents()` | `getOrganizerEvents()` | ✅ Oui | **PARTIAL** |
| Provider cache | React Query (partagé) | React Query (partagé) | ✅ Oui | **PARTIAL** |
| Filtrage | `pickActiveMotherCard()` | `filterOrganizerEvents()` + `sortOrganizerEvents()` | ❌ Non | **PASS** |
| État local | — | `search`, `filter`, `sort` | ❌ Non | **PASS** |
| Résumé carte | `computeMotherCardListSummary()` | via `MotherCardPremiumCard` (interne) | Partiel | **PASS** |

---

## Hook partagé — détail

```typescript
// hooks/useOrganizerEvents.ts
queryKey: ['organizer-events', user?.id]
queryFn: () => getOrganizerEvents(user!.id)
```

Les deux écrans consomment **la même query cache** — refetch sur l'un rafraîchit l'autre (comportement souhaité).

---

## Logique métier unique Mother Cards

| Fichier | Rôle exclusif MC |
|---------|------------------|
| `lib/experience-filters.ts` | Filtres Actives/Brouillons/Terminées/Archivées |
| `lib/experience-filters.ts` | Tri Récent/Titre/Readiness/Date |
| `evenements/index.tsx` | État `search`, `filter`, `sort` |

Accueil n'importe **pas** `experience-filters.ts`.

---

## Verdict global données

### **PARTIAL**

- **Fetch** : source identique (normal pour une liste + dashboard)
- **Présentation** : logique filtrage/tri **dédiée** à Mother Cards
- **Mission** : Accueil = 1 MC active · MC tab = bibliothèque complète

> Ce PARTIAL n'invalide pas la section : ce n'est pas un alias Accueil, c'est une **vue différente** sur les mêmes données organisateur.
