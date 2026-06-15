# HUB COMMAND CENTER — Phase 8.95

**Date** : 11 juin 2026  
**Objectif** : Copilote événementiel en tête de Hub — l'organisateur sait toujours où il en est.

---

## Rôle

Le **Event Command Center** remplace la barre Readiness isolée + bloc CTA dupliqué. C'est le centre de contrôle unique :

| Zone | Contenu |
|------|---------|
| Phase | Brouillon · Préparation · Jour J · Après événement |
| État | Statut Mother Card (publié, live, terminé…) |
| Readiness | Score 0–100 % + libellé |
| Blocage | Alerte rouge si étape critique manquante |
| Distribution | Barre progression (mode préparation uniquement) |
| Action | **Une seule** CTA principale |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `components/event-hub/EventCommandCenter.tsx` | UI copilote |
| `lib/event-hub-os.ts` | `computeEventHubOs()` — phase, NBA, blocage |
| `lib/event-readiness.ts` | Score et checklist (données hub existantes) |
| `app/(tabs)/evenements/[id]/index.tsx` | Intégration en tête du Hub |

---

## Données affichées

- **Readiness** : checklist 6 étapes (accès, équipe, distribution, scanner, test, Jour J)
- **Prochaine action** : résolue par phase + readiness (`resolveNextBestAction`)
- **Blocage** : brouillon non publié, scanner non activé Jour J, étape < 50 % en préparation
- **État événement** : `formatEventStatus(event.status)`

---

## Verdict Phase 8.95

**PASS** — Command Center opérationnel, une CTA, contexte Mother Card conservé.
