# HUB OPERATIONAL CENTER — Phase 8.9

**Date** : 11 juin 2026  
**Objectif** : Hub = centre opérationnel · Event Readiness · prochaine action.

---

## Event Readiness (0–100 %)

**Fichier** : `lib/event-readiness.ts`  
**UI** : `EventReadinessBar`

Calcul depuis données hub **existantes** (aucune RPC) :

| Pilier | Source |
|--------|--------|
| Accès configurés | `event.metrics.accessesMax` |
| Équipe | `team.totalStaff` |
| Distribution | `inviter.sent` / `vendre.ticketsSold` |
| Scanner | `teamStaff` ou scans |
| Test accès | `inviter.used` / `scanner.validated` |
| Jour J | publié + distribution + scanner |

---

## Questions Hub (réponses UI)

| Question | Réponse UI |
|----------|------------|
| Que manque-t-il ? | Event Readiness % + checklist |
| Que faire maintenant ? | CTA = prochain item checklist |
| Prochain objectif ? | Label readiness (En préparation → Jour J prêt) |

---

## Structure Hub (`evenements/[id]/index.tsx`)

```
CinematicEventHero
EventReadinessBar
DistributionProgress + CTA intelligent
EventChecklistPanel
EventDayPanel
TrustActivityStrip (max 2)
HubGroupedPortal
```

---

## Verdict Phase 8.9

**PASS** — Hub opérationnel avec score readiness et CTA checklist.
