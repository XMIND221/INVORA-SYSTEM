# Cinematic Event Hub — Phase 8 Sprint 3

## Objectif

Transformer le Hub en expérience émotionnelle : **l'événement avant les outils**.

## Hiérarchie écran Hub

```
1. CinematicEventHero      — photo immersive, countdown, badges
2. État global             — statut événement
3. DistributionProgress    — barre progression accès/billets
4. Prochaine action        — CTA unique (resolveEventAction)
5. TrustActivityStrip      — activité réelle
6. Outils                  — HubGroupedPortal (après)
```

## Composants

| Composant | Rôle |
|-----------|------|
| `CinematicEventHero` | Hero 220px, gradient, countdown |
| `DistributionProgress` | sent/total ou sold/capacity |
| `TrustActivityStrip` | Signaux confiance |

## Countdown

`lib/event-countdown.ts` — parse `startsAt` depuis `OrganizerEventListItem`.

## Principe

> Jamais l'inverse : les outils ne précèdent jamais l'émotion de l'événement.

## Fichier principal

`apps/mobile/app/(tabs)/evenements/[id]/index.tsx`

## Critère de sortie

Hub émotionnel — hero + progression + action avant portail modules.
