# VARIANTS V2 — Phase 5

**Date :** 2025-06-10

---

## Problème

Variantes = changement de **couleurs** seulement — peu différenciées.

---

## Solution (sans nouvelle RPC)

### `lib/variant-dna.ts`

Chaque variante mappe vers un **système graphique** (`design-identity-engine`) avec traits explicites :

| Système | Layout | Typo | Frame | QR | Mood |
|---------|--------|------|-------|-----|------|
| prestige | Centré minimal | Serif luxe | Cadre or | Bas droite | Prestige Gold |
| royal | Bandeau culturel | Serif + motifs | Motifs | Cartouche | Royal African |
| minimal | Aéré blanc | Sans géo | Aucun | Sous-titre | Editorial |
| luxury | Contraste fort | Sans bold | Ligne premium | Stub billet | Luxury Black |
| crystal | Glass layers | Fine sans | Blur | Carte flottante | Crystal |
| future | Asymétrique | Mono tech | Néon | Terminal | Future neon |

### Pipeline existant réutilisé

```
VariantPreset.name
  → graphicSystemIdForVariant()
  → GRAPHIC_SYSTEMS (layout, frame, typography)
  → support-compositions (composition, QR zone)
  → LiveSupportRender
```

### UI

`StyleVariantPicker` affiche `variantDnaSummary(v)` au lieu de « pas une palette ».

---

## Reconnaissance immédiate

Chaque variante montre :
- Badge système (PRE, ROY, MIN…)
- Résumé layout · typo
- Preview `LiveSupportRender` temps réel

---

## Hors scope Phase 5

- Nouveaux presets DB
- Rendu 3D / animations par variante (P2)
