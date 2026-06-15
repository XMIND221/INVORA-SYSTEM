# EVENT STATUS ENGINE — Phase 8.95B

**Date** : 11 juin 2026  
**Objectif** : Statuts métier instantanément compréhensibles.

---

## Statuts lifecycle

| Statut | Label | Déclencheur |
|--------|-------|-------------|
| `draft` | Brouillon | status = draft |
| `ready` | Prêt | publié, pas encore de distribution |
| `distribution` | Distribution | invitations/billets envoyés |
| `event_day` | Jour J | live ou date = aujourd'hui |
| `ended` | Terminé | ended / cancelled |
| `archived` | Archivé | archived |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `lib/event-status-engine.ts` | `resolveEventLifecycleStatus()` · labels · couleurs |
| `lib/mother-card-list-summary.ts` | Summary pour cartes liste |
| `components/mother-card/MotherCardPremiumCard.tsx` | Badge lifecycle |
| `components/event-hub/EventCommandCenter.tsx` | Statut Hub |

---

## Distinction technique vs métier

| Couche | Exemple |
|--------|---------|
| Technique (`formatEventStatus`) | Publié, Planifié, En cours |
| Métier (`formatEventLifecycleStatus`) | Prêt, Distribution, Jour J |

L'UI produit utilise le **statut métier**.

---

## Verdict Phase 8.95B

**PASS** — 6 statuts clairs, affichés sur cartes et Hub.
