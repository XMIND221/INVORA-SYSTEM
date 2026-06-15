# HUB LIFECYCLE — Phase 8.96

**Date** : 11 juin 2026  
**Route** : `/(tabs)/evenements/[id]`

---

## Flow cycle réel

```
Préparer → Distribuer → Contrôler → Scanner → Suivre → Revenus → Clôturer
```

---

## Structure Hub (sans mur de modules)

| # | Composant | Rôle lifecycle |
|---|-----------|----------------|
| 1 | CinematicEventHero | Identité MC |
| 2 | EventCommandCenter | Phase + readiness + NBA + statut lifecycle |
| 3 | EventTimelineV2 | Avant / Pendant / Après |
| 4 | HubModePanel | Raccourcis phase |
| 5 | EventChecklistPanel | Préparation |
| 6 | TrustActivityStrip | Jour J |

**HubGroupedPortal** — absent (mur de modules supprimé Phase 8.95B).

---

## Alignement lifecycle

- Command Center `statusLabel` = phase lifecycle (`formatEventLifecycleStatus`)
- `phaseLabel` = mode opérationnel Hub OS (`Préparation`, `Jour J`…)

---

## Verdict Phase 8.96

**PASS**
