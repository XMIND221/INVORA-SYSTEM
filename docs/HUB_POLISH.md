# HUB POLISH — Phase 8.8

**Date** : 11 juin 2026  
**Objectif** : Hub compris en < 10 s · moins de densité · expérience visuelle.

---

## Problèmes 8.7

- Ligne « État » redondante avec badges hero
- Bloc « Outils » + lien Statistiques dupliqué (portail Suivre)
- Trust strip illimitée
- Progression + CTA séparés par labels administratifs

---

## Changements (`evenements/[id]/index.tsx`)

| Supprimé / réduit | Raison |
|-------------------|--------|
| `stateRow` (État / statut) | Déjà dans `CinematicEventHero` badges |
| `toolsHeader` + lien Stats | Doublon portail « Statistiques » |
| Label « Prochaine action » | CTA auto-explicatif |
| Trust signals | Limité à **2** cartes max |

| Regroupé | Effet |
|----------|-------|
| `DistributionProgress` + CTA | Bloc unique « agir maintenant » |
| Portail groupé | Tuiles compactes (48px min) |

## Portail (`HubGroupedPortal.tsx`)

- Tuiles plus basses · typo 12px medium
- Stats en muted (secondaires) · labels prioritaires

---

## Lecture en 10 secondes

```
1. Hero cinématique → quelle Mother Card ?
2. Barre distribution → où j'en suis ?
3. CTA → que faire ?
4. (optionnel) 2 signaux confiance
5. 3 groupes portail → où aller
```

---

## Verdict Phase 8.8

**PASS** — Densité réduite ~30 % · hiérarchie hero → action → outils.
