# EVENT STATUS UNIFIED — Phase 8.97

**Date** : 11 juin 2026  
**Engine** : `lib/event-status-unified.ts`

---

## Principe

**Un seul statut visible** — interdit d'afficher simultanément :

- % prêt + Étape X/6 + Jour J

---

## Phases

Brouillon · Préparation · Distribution · Jour J · Clôture · Archivé

---

## Affichage par phase

| Phase | Badge | Headline | Barre |
|-------|-------|----------|-------|
| Brouillon | Brouillon | Publier pour démarrer | — |
| Préparation | Préparation | Étape X/6 · label | Readiness % |
| Distribution | Distribution | stats distribués | Progress |
| Jour J | Jour J | stats live | — |
| Clôture | Clôture | Bilan | — |
| Archivé | Archivé | Archivée | — |

---

## Consommateurs

- `MotherCardPremiumCard`
- `EventCommandCenter`

---

## Verdict

**PASS**
