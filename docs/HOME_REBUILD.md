# HOME REBUILD — Phase 5

**Date :** 2025-06-10  
**Fichier :** `apps/mobile/app/(tabs)/accueil.tsx`

---

## Avant

- Wallet, commissions, scanner, KPIs à zéro, actions rapides
- Accueil dispersé — pas centré Mother Card

## Après

### Sans Mother Card (`events.length === 0`)

| Affiché | Supprimé |
|---------|----------|
| Hero premium (`HomeMotherCardOnboarding`) | Wallet |
| 3 étapes : Créer · Distribuer · Contrôler | Commissions |
| CTA « Créer ma première Mother Card » | Scanner |
| | KPIs |
| | Quick actions |
| | DashboardKpiGrid |

### Avec Mother Cards

| Affiché |
|---------|
| Mes expériences |
| `ExperienceHeroCard` × N |
| Recherche (titre, ville, date) |
| Filtres : Toutes · Actives · Brouillons · Terminées |
| CTA « Nouvelle expérience » |

**Clic carte → Hub** (`/evenements/[id]`)

---

## Composants

- `HomeMotherCardOnboarding`
- `ExperienceHeroCard`
- `lib/experience-filters.ts`

---

## Critère

> « Où est ma Mother Card ? » → Liste ou CTA création visible immédiatement.
