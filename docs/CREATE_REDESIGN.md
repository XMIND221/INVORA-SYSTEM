# CREATE REDESIGN — Phase 5

**Date :** 2025-06-10

---

## Objectif

Expérience **Canva** — Mother Card visible pendant toute la création.

---

## Preview persistante

### `CreateStepHeader` (toutes étapes sauf 7–8)

Bandeau compact Mother Card au-dessus de chaque étape :

- Thumbnail photo
- Label MOTHER CARD
- Titre / catégorie
- Univers · variante

**Masqué :** étapes Preview et Publish (plein écran MotherCardVisual).

---

## 1 objectif par étape

| # | Étape | Objectif unique |
|---|-------|-----------------|
| 1 | Category | Choisir univers |
| 2 | Photo | Image principale |
| 3 | Info | Titre & date |
| 4 | Location | Lieu |
| 5 | Participants / Billetterie | Accès ou prix |
| 6 | Variant | Style DNA |
| 7 | Preview | Aperçu supports |
| 8 | Publish | Mother Card |

Barre de progression intégrée dans `CreateStepHeader`.

---

## Réductions

- Preview strip compacte (pas de carte disproportionnée sur steps 1–6)
- `MotherCardVisual` réservé publish/preview
- Pas de nouvelle étape — simplification visuelle uniquement

---

## Fichiers

- `components/create/CreateStepHeader.tsx` — preview intégrée
- `components/create/CreatePreviewDock.tsx` — helper (optionnel)
