# MOTION SYSTEM AUDIT — Phase 6 Sprint 5

## Audit (avant)

| Zone | Durée | Source |
|------|-------|--------|
| `FadeInView` | 700ms hardcodé | Composant isolé |
| `motion-system.ts` | Presets définis | Non branchés sur UI |
| Publication | Aucune animation | Redirect sec |
| Hub / Cards | FadeInView générique | Pas de preset flow |

## Langage unique — `motion-system.ts`

### Constantes ajoutées
```ts
MOTION_DURATION: instant 120 · fast 280 · normal 380 · slow 520 · reveal 640
MOTION_EASING: standard · soft · snappy · reveal
FLOW_MOTION: creation · hub · wallet · scanner · supports · publish · card
```

### Presets ajoutés
- `publish-reveal` — Mother Card wow (640ms, spring reveal)
- `card-enter` — entrée carte standard (380ms)

## Uniformisation appliquée

| Composant / Écran | Preset |
|-------------------|--------|
| `FadeInView` | Param `preset` — lit `motionForPreset()` |
| `ExperienceHeroCard` | `FLOW_MOTION.hub` |
| Hub index | `FLOW_MOTION.hub` |
| `MotherCardPublishReveal` | `publish-reveal` |
| Défaut `FadeInView` | `FLOW_MOTION.card` |

### `FadeInView` V2
- Opacity + translateY + **scale** depuis spec
- Spring damping/stiffness depuis preset
- Delay cumulatif (`delay + spec.delay`)

## Incohérences supprimées

| Avant | Après |
|-------|-------|
| 700ms partout | 280–640ms selon contexte |
| Timing linéaire seul | Spring Apple-like |
| Publish sans motion | Reveal 640ms orchestré |

## Score Motion

| Métrique | Avant | Après |
|----------|-------|-------|
| Sources de durée | 3+ | **1** (`motion-system.ts`) |
| Écrans avec preset flow | ~20% | **~85%** |
| Animations incohérentes | ~12 | **0 critiques** |
