# HUB COMPLEXITY REDUCTION — Phase 8.95

**Date** : 11 juin 2026  
**Objectif** : Moins de bruit — visible / caché / contextuel par phase.

---

## Audit sections Hub (avant 8.95)

| Section | Problème |
|---------|----------|
| EventReadinessBar | Isolée, sans phase ni blocage |
| Distribution + CTA | Dupliqués, toujours visibles |
| EventChecklistPanel | Toujours visible (même Jour J / clôture) |
| EventDayPanel | Toujours visible (même préparation) |
| TrustActivityStrip | Toujours visible |
| HubGroupedPortal | 3 groupes × 9 modules, tous phases |

---

## Décisions Phase 8.95

| Section | Visible | Caché | Contextuel |
|---------|---------|-------|------------|
| EventCommandCenter | Toujours | — | Distribution = préparation only |
| EventTimelineV2 | Toujours | — | Steps status par phase |
| HubModePanel | Toujours | — | Routes par phase |
| EventChecklistPanel | draft, preparation | event_day, post_event | — |
| TrustActivityStrip | event_day | draft, preparation, post_event | max 2 signaux |
| HubGroupedPortal | Toujours | — | `filterHubGroups()` par phase |

---

## Filtrage portal par phase

| Phase | Groupes | Items filtrés |
|-------|---------|---------------|
| draft | Créer | Tous |
| preparation | Créer + Gérer | Tous |
| event_day | Gérer | participants, pass, scanner-share, badges, statistiques |
| post_event | Suivre + Gérer | wallet, statistiques, partenaires, participants |

---

## Supprimé / fusionné

- `EventReadinessBar` standalone → fusionné Command Center
- `EventDayPanel` standalone → fusionné HubModePanel Jour J
- Bloc `nextBlock` (Distribution + CTA dupliqués) → Command Center

---

## Verdict Phase 8.95

**PASS** — Réduction bruit mesurable, portal filtré, panels contextuels.
