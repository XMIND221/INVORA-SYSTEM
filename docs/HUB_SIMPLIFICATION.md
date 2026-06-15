# HUB SIMPLIFICATION — Phase 5

**Date :** 2025-06-10  
**Objectif :** < 800px scroll · Mother Card first

---

## Avant (Phase 4.5)

- 12 chips `MotherCardHubNav` + portal grid
- KPI toujours affichés (y compris zéros)

## Après

### Index hub (`evenements/[id]/index.tsx`)

```
[MOTHER CARD]                    [⚙ Paramètres]
Cover 120px
Hero (titre · univers · statut)
Prochaine action (CTA unique)
KPI essentiels (uniquement si > 0)
HubGroupedPortal (3 groupes)
```

**Scroll estimé : ~600–750px** ✅

### Groupes (`hubGroupsForUniverse`)

| Groupe | Modules |
|--------|---------|
| **Créer** | Supports · Invitations *ou* Billets |
| **Gérer** | Participants · Équipe · Scanner |
| **Suivre** | Revenus · Statistiques · Partenaires |

Paramètres : **icône header uniquement** (pas dans grille).

### Modules hub (`HubScreenLayout`)

- `HubCompactHeader` : ← Mother Card · [module] · ⚙
- Plus de 12 chips horizontales

### Event OS

Reste dans `statistiques.tsx` (Phase 4.5 conservée).

---

## Fichiers

- `lib/mother-card.ts` → `hubGroupsForUniverse()`
- `HubGroupedPortal.tsx`
- `HubCompactHeader.tsx`
