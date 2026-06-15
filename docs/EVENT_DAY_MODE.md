# MODE JOUR J — Phase 8.95

**Date** : 11 juin 2026  
**Déclencheur automatique** :

- `event.status === 'live'`, **ou**
- `startsAt` = même jour calendaire que aujourd'hui, **ou**
- `startsAt` passé + statut `published`

---

## Objectif

Opérations terrain — scanner, entrées, incidents, alertes.

---

## Surfaces actives

| Surface | Contenu |
|---------|---------|
| Command Center | Phase badge « Jour J » · NBA scanner/entrées/refus |
| HubModePanel | Scanner-share · Participants · Pass · Statistiques · **Scanner live** (tab) |
| Alertes | Entrées validées · Accès refusés (compteurs scanner) |
| TrustActivityStrip | 2 signaux confiance max |
| HubGroupedPortal | Groupe **Gérer** filtré (participants, pass, scanner, badges, stats) |

---

## NBA Jour J

1. 0 scan → **Commencer contrôle accès** (tab Scanner)
2. Refus > 0 → **Voir les accès refusés**
3. Sinon → **Suivre les entrées** (Participants)

---

## Masqué Jour J

- EventChecklistPanel (préparation terminée ou secondaire)
- Groupe portal **Créer** (supports, invitations — pas prioritaire terrain)
- Distribution progress (Command Center)

---

## Verdict Phase 8.95

**PASS** — Détection auto, priorités terrain, alertes refus/entrées.
