# MOTHER CARD SECTION — Phase 8.95B

**Date** : 11 juin 2026  
**Route** : `/(tabs)/evenements`

---

## Contenu

| Zone | Description |
|------|-------------|
| CTA top | **Nouvelle Mother Card** |
| Recherche | Toujours visible |
| Filtres | Toutes · Actives · Brouillons · Terminées · Archivées |
| Tri | Récent · Titre · Readiness · Date |
| Liste | `MotherCardPremiumCard` pour chaque MC |

---

## Filtres

| Filtre | Statuts inclus |
|--------|----------------|
| Actives | published, live, scheduled |
| Brouillons | draft |
| Terminées | ended, cancelled |
| Archivées | archived |
| Toutes | Tout sauf archivées |

---

## Fichiers

| Fichier | Rôle |
|---------|------|
| `app/(tabs)/evenements/index.tsx` | Section dédiée |
| `lib/experience-filters.ts` | Filtres + tri |
| `components/mother-card/MotherCardPremiumCard.tsx` | Carte premium |

---

## Verdict Phase 8.95B

**PASS** — Toute la gestion de liste vit dans l'onglet Mother Cards.
