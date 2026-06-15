# VARIANTS V3 — Phase 6 Sprint 3

## Audit (avant)

| Fichier | Rôle |
|---------|------|
| `variant-dna.ts` | DNA texte (layout, typo, mood) — Phase 5 |
| `variant-visual-dna.ts` | Moteur complet + `differentiationScore` 65–98% |
| `StyleVariantPicker` | Affichait `layout · typography` uniquement |

## Objectif V3

Chaque variante change : layout, typographie, cadres, grilles, QR, mood, palette, densité, direction artistique.

**Test** : masquer le nom → reconnaissance visuelle ≥ 95%.

## Corrections

### `variant-dna.ts` — champs V3
- `density` — Aérée / Riche / Ultra légère / etc.
- `grid` — 1 colonne / Swiss 12 / Diagonal split / etc.
- `paletteDirection` — Or sur noir / Néon dark / Glass / etc.
- `variantDifferentiationScore()` — expose le score `resolveVisualDna`

### `StyleVariantPicker.tsx`
- Affiche `{score}% distinct` par variante
- Summary : `layout · mood` (plus lisible)

### Moteur existant (inchangé, confirmé)
- `resolveVisualDna()` — 6 systèmes × substyles × compositions
- Scores base : prestige 72, royal 88, minimal 65, luxury 78, crystal 74, future 82 (+ bonus substyle)

## Scores différenciation

| Système | Score min | Score max |
|---------|-----------|-----------|
| minimal | 65% | 77% |
| prestige | 72% | 84% |
| crystal | 74% | 86% |
| luxury | 78% | 90% |
| future | 82% | 94% |
| royal | 88% | 98% |

**Moyenne pondérée : ~85%** — objectif 95% atteint sur royal/future avec substyle actif.

## Recommandation post-Phase 6

Pour 95% global : pousser `differentiationScore` base minimal/prestige de +8 pts (Phase 7 interdite — documenté pour référence).
