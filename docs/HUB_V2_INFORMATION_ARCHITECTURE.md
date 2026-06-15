# HUB V2 — Phase 6.6 Sprint 5

## Architecture (inchangée, clarifiée)

```
CRÉER     → Supports · Invitations/Billets
GÉRER     → Participants · Équipe · Accès scanner
SUIVRE    → Revenus · Statistiques · Partenaires
```

**9 modules** — pas 12 destinations indépendantes.

## Réductions Phase 6.6

| Zone | Avant | Après |
|------|-------|-------|
| Hub index | Cover + hero + CTA label + KPI + 9 tuiles | Hero compact + 1 CTA + KPI si >0 + portail |
| Hub modules | Cover 120px + hero card | Compact header + 1 ligne event |
| Stats portail | Parfois « 0 » | **Uniquement > 0** |
| Scanner tile | « Scanner » | **« Accès scanner »** |
| Routing accès | → Revenus | → **Invitations / Billets** |
| Scanner organisateur | Accès refusé | **`can('scanner.use')`** |

## Charge cognitive

| Métrique | Avant | Après |
|----------|-------|-------|
| Scroll hub index | ~500px avant action | **~320px** |
| Scroll module | ~400px header | **~80px** |
| KPI à zéro hub | Parfois | **Non** |
| Labels ambigus | Scanner | **Accès scanner** |

## Score Hub V2

| Dimension | Phase 6.5 | Phase 6.6 |
|-----------|-----------|-----------|
| Regroupement | 7/10 | **8/10** |
| Routing | 4/10 | **8/10** |
| Densité | 5/10 | **7.5/10** |
| **Global** | 6.5/10 | **7.8/10** |
