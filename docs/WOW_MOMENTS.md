# WOW Moments — Phase 8 Sprint 7

## Objectif

Moments mémorables sans ralentir l'application.

## Moments audités

| Moment | Implémentation |
|--------|----------------|
| Création Express | Progress bar 4 étapes + preview Mother Card live |
| Publication | `MotherCardPublishReveal` — spring scale, glow loop, durée création |
| Partage | Haptics existants + `PartnerSharePanel` |
| Scan réussi | `ScannerFullScreenResult` — pulse scale + vibration 80ms |
| Scan refusé | Vibration pattern double |
| Pass généré | `DigitalPassCard` + wallet reveal motion |

## Motion system

`design/motion-system.ts` — presets canoniques :

- `publish-reveal` — Mother Card publication
- `scanner-pulse` — validation scan
- `hub-enter` — entrée hub cinématique
- `card-enter` — MotherCardStrip

## Contraintes

- `useNativeDriver: true` partout
- Durées ≤ 640ms (sauf reveal publication)
- Pas d'animation bloquante sur navigation

## Critère de sortie

5 moments WOW identifiés avec feedback haptique ou motion premium.
