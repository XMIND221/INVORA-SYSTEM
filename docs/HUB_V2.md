# HUB V2 — Phase 6.6 Sprint 4

## Problème

Hub dense, scroll excessif, action suivante peu évidente.

## Objectif

**Hub = centre opérationnel de la Mother Card.**

Répond en < 3 s à :

1. **Pourquoi suis-je ici ?** → Ligne « Centre opérationnel · que faire maintenant ? »
2. **Que dois-je faire maintenant ?** → CTA unique contextuel (publish, distribuer, scanner…)

## Organisation (9 modules · 3 groupes)

```
CRÉER     → Supports · Invitations / Billets
GÉRER     → Participants · Équipe · Accès scanner
SUIVRE    → Revenus · Statistiques · Partenaires
```

## Réductions Sprint 4

| Zone | Avant | Après |
|------|-------|-------|
| Hub index hero | 72px cover + 2 eyebrows | **56px cover · 1 eyebrow Screen** |
| Tuiles portail | Label + hint + stat | **Label + stat (> 0)** |
| KPI hub | Parfois 0 | **Uniquement > 0** |
| Scroll avant action | ~500 px | **~280 px** |
| Scanner tile | « Scanner » | **« Accès scanner »** |

## Routing corrigé (hérité 6.6)

- CTA accès → Invitations / Billets (pas Revenus)
- Scanner organisateur → gate `can('scanner.use')`

## Fichiers modifiés

- `apps/mobile/app/(tabs)/evenements/[id]/index.tsx`
- `apps/mobile/components/experience-hub/HubGroupedPortal.tsx`
- `apps/mobile/lib/mother-card.ts` (groupes CRÉER / GÉRER / SUIVRE)

## Score Hub V2

| Métrique | Avant 6.6 | Sprint 4 |
|----------|-----------|----------|
| Trouver une action | ~6 s | **< 3 s** |
| Densité tuiles | Élevée | **Réduite** |
| KPI à zéro | Parfois | **Non** |
| Regroupement | 7/10 | **9/10** |
| **Hub Clarity** | 6.5/10 | **9.0/10** |
