# CATEGORY RESTRUCTURE — Phase 8.98

**Date** : 11 juin 2026  
**Mission** : Séparer strictement les catalogues INVITER et VENDRE à la création.

---

## Principe

Le mode choisi à `create/universe.tsx` **filtre** la grille catégorie.  
Impossible de sélectionner Mariage en VENDRE ou Concert en INVITER (UI).

---

## Slugs INVITER (`INVITER_CATEGORY_SLUGS`)

```
mariage, bapteme, anniversaire, soiree_privee, experience_vip, conference
```

| Label mission | Statut |
|---------------|--------|
| Mariage | ✅ |
| Baptême | ✅ |
| Anniversaire | ✅ |
| Fiançailles | ❌ slug à créer |
| Réunion familiale | ❌ slug à créer |
| Cérémonie privée | ⚠️ `soiree_privee` |
| Événement associatif | ❌ slug à créer |
| Conférence sur invitation | ✅ `conference` |

---

## Slugs VENDRE (`VENDRE_CATEGORY_SLUGS`)

```
concert, festival, sport, exposition, formation, networking, gala, conference, entreprise
```

| Label mission | Statut |
|---------------|--------|
| Concert | ✅ |
| Festival | ✅ |
| Spectacle | ⚠️ mapper vers `gala` ou nouveau slug |
| Match / Tournoi | ⚠️ via `sport` |
| Salon | ⚠️ via `exposition` (salon-pro) |
| Exposition | ✅ |
| Formation | ✅ |
| Masterclass | ⚠️ via `formation` (séminaire) |
| Networking | ✅ |
| Conférence | ✅ (partagé avec INVITER — choix mode d'abord) |
| Séminaire | ⚠️ via `formation` |

---

## Exclusions VENDRE (mission)

**Supprimés de la grille VENDRE** :
- Mariage (`mariage`)
- Baptême (`bapteme`)
- Anniversaire (`anniversaire`)
- Soirée privée (`soiree_privee`)
- VIP privé (`experience_vip`)

---

## Implémentation

```typescript
// lib/mode-operating-system.ts
categoriesForUniverse(universe, CATEGORY_EXPERIENCES)
isCategoryAllowedForUniverse(slug, universe)

// create/category.tsx
const categoryList = categoriesForUniverse(draft.universe, CATEGORY_EXPERIENCES);
```

---

## P1 — Catalogue canonique complet

1. Ajouter slugs manquants dans `creative-categories.ts`
2. Entrées dédiées dans `category-experience.ts` (Fiançailles, Forum, Spectacle…)
3. Contrainte DB optionnelle : `events.category_slug` CHECK par `universe`

---

## Fichiers

- `lib/mode-operating-system.ts`
- `lib/creative-categories.ts`
- `lib/category-experience.ts`
- `app/(tabs)/evenements/create/category.tsx`
