# EXPERIENCE CANON — Phase 5

**Date :** 2025-06-10

---

## Composant unique

**`ExperienceHeroCard`** — `components/experience/ExperienceHeroCard.tsx`

### Contenu

| Champ | Source |
|-------|--------|
| Photo | `event.coverUrl` |
| Titre | `event.title` |
| Date | `event.dateLabel` |
| Ville | `event.location` (premier segment) |
| Participants | `metrics.accesses` ou `metrics.tickets` |
| Revenus | `metrics.revenueEur` → FCFA |
| Progression | % vs max |
| Statut | `formatEventStatus` |
| Prochaine action | `resolveEventAction` |

### Interdit (remplacé)

| Ancien | Statut |
|--------|--------|
| `ExperienceCardPremium` | **Déprécié** — plus utilisé |
| `ExperienceRowCard` | **Mort** — aucun import |

### Navigation

```
ExperienceHeroCard onPress → /(tabs)/evenements/[id]  (Hub)
```

---

## Surfaces utilisant le canon

- `accueil.tsx`
- `evenements/index.tsx`
