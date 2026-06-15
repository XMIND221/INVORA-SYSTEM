# Visual Signature — Phase 8 Sprint 6

## Objectif

Chaque univers immédiatement reconnaissable — **pas un simple changement de couleur**.

## Univers audités

| Système | Mood | Différenciation |
|---------|------|-----------------|
| Royal African | Motifs · bandeaux | Image 56px, barre 4px, QR 58px |
| Prestige Gold | Serif luxe | Serif title, barre 3px |
| Crystal | Glass layers | Barre 2px, QR 48px |
| Luxury Black | Contraste fort | Barre 4px, sans bold |
| Future | Diagonal tech | Layout column, QR 44px |
| Editorial | Swiss minimal | Image 40px, barre 1px |

## Moteurs

- `lib/variant-dna.ts` — composition, typographie, QR placement, mood
- `lib/variant-preview-style.ts` — `titleFontForVariant`, `previewLayoutForVariant`, `accentBarHeightForVariant`, `qrSizeForVariant`
- `components/create/MotherCardVisual.tsx` — rendu Mother Card DNA-aware
- `components/create/CreateStepHeader.tsx` — preview live par variante

## Règle

> Interdiction : simple changement de couleur. Chaque univers modifie composition, hiérarchie, typographie, formes, QR, disposition.

## Score différenciation

`variantDifferentiationScore()` — `lib/variant-dna.ts`

## Critère de sortie

6 univers distincts sans lire le nom de la variante.
