# Mother Card Everywhere — Phase 8 Sprint 1

## Objectif

La Mother Card est le fil conducteur visuel sur tous les parcours authentifiés.

## Audit écrans

| Écran | Avant | Après |
|-------|-------|-------|
| Accueil | `ExperienceHeroCard` Mother Card | ✅ Conservé (Phase 7.5) |
| Mes expériences | `ExperienceHeroCard` | ✅ Conservé |
| Hub événement | Mini hero | ✅ `CinematicEventHero` immersive |
| Wallet | Finance seule | ✅ `MotherCardStrip` — dernière Mother Card organisateur |
| Compte | Texte plat | ✅ `MotherCardStrip` identité |
| Profil public | Carte classique | ✅ `MotherCardStrip` profil |

## Composant partagé

`apps/mobile/components/mother-card/MotherCardStrip.tsx`

- Photo ou gradient fallback
- Barre accent univers
- Eyebrow MOTHER CARD
- Titre + meta
- Tap optionnel

## Règle produit

> L'utilisateur doit toujours voir son univers événementiel — jamais un écran administratif sans ancrage visuel.

## Critère de sortie

Mother Card visible sur les 6 zones auditées.
