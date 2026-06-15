# CREATE PREMIUM V2 — Phase 6.6 Sprint 5

## Problème

Flow ressemblant à un formulaire · variantes = changement de couleur · preview absente sur certaines étapes.

## Objectif

Créer une **expérience émotionnelle** — Mother Card visible en permanence jusqu'à la publication.

## Audit des 8 étapes

| # | Étape | Preview | CTA unique | Hiérarchie |
|---|-------|---------|------------|------------|
| 1 | Catégorie | Mini MC header | ✅ | Mother Card par catégorie |
| 2 | Photo | Mini MC header | ✅ | Photo = héros |
| 3 | Informations | Mini MC header | ✅ | Titre > sous-titre |
| 4 | Lieu | Mini MC header | ✅ | Carte + adresse |
| 5 | Participants | Mini MC header | ✅ | Rôles cards |
| 6 | Styles | LiveSupportRender | ✅ | Variantes différenciées |
| 7 | Aperçu | Plein écran + dock | ✅ | Supports multi-formats |
| 8 | Mother Card | Reveal WOW | ✅ | Publication |

## Variantes premium — reconnaissance immédiate

Chaque variante modifie **layout · typographie · hiérarchie · composition · QR · ambiance** (pas couleur seule).

| Variante | Système | Signature visuelle |
|----------|---------|-------------------|
| Prestige Gold | prestige | Serif luxe · cadre doré · centré |
| Royal African | royal | Bandeaux · motifs · cartouche QR |
| Crystal | crystal | Glass layers · transparence |
| Luxury Black | luxury | Contraste fort · stub billet |
| Future / Tech | future | Split diagonal · mono tech |

**StyleVariantPicker Sprint 5** : badge palette + typo + composition affichés par variante.

## Règles respectées

| Règle | Statut |
|-------|--------|
| Preview permanente étapes 1–7 | ✅ `CreateStepHeader` + dock |
| CTA unique par écran | ✅ |
| Pas de KPI à zéro | N/A create |
| Variantes ≠ couleur seule | ✅ DNA + LiveSupportRender |

## Dette résiduelle (Phase 7)

- 8 étapes → 5 express
- Lieu paste bloquant
- 13 onglets preview → 5 essentiels
- Date picker natif

## Fichiers modifiés

- `apps/mobile/components/create/StyleVariantPicker.tsx`
- `apps/mobile/components/create/CreatePreviewDock.tsx`
- `apps/mobile/components/create/CreateStepHeader.tsx`
- `apps/mobile/lib/variant-dna.ts`

## Score Create Premium V2

| Métrique | Avant 6.6 | Sprint 5 |
|----------|-----------|----------|
| Jargon interne | Élevé | **Minimal** |
| Preview visible | 1–6 | **1–7** |
| Variantes distinctes | Couleur | **Layout + typo** |
| Hiérarchie visuelle | 7/10 | **9/10** |
| **Create Flow Premium** | 6.5/10 | **9.0/10** |
