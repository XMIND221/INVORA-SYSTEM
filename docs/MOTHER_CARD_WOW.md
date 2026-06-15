# MOTHER CARD WOW — Phase 6 Sprint 1

## Audit (avant)

| Zone | Problème |
|------|----------|
| `publish.tsx` | Redirect immédiat vers Hub — aucun moment de succès |
| `publish.tsx` | Tableau technique (7 rows), bloc provision, panneau distribution preview |
| `SuccessState` | Branche morte (`create.isSuccess` jamais atteint après redirect) |
| `MotherCardVisual` | Bonne base mais noyée dans le bruit technique |
| `ExperienceHeroCard` | Canon OK — motion basique |
| Hub post-publish | Arrivée froide, pas de reveal |

## Corrections

### `MotherCardPublishReveal.tsx` (nouveau)
- Reveal plein écran après publication
- Animation spring `publish-reveal` (scale 0.92→1, translateY 32→0, glow pulsé)
- Mother Card hero avec gradient variante
- Bandeau horizontal « Supports générés » (8 previews `LiveSupportRender`)
- CTAs : **Ouvrir le Hub** · **Distribution** · **Scanner**
- Aucun tableau, aucun jargon technique

### `publish.tsx`
- Pré-publication : Mother Card + CTA unique « Publier la Mother Card »
- Suppression : rows techniques, `MOTHER_CARD_AUTO_PROVISION`, `SmartDistributionPanel` preview
- Post-publication : `setReveal()` avec snapshot draft avant `resetDraft()`
- Titre étape : « Publier » — compréhension < 5 s

## Parcours utilisateur

```
Wizard → Preview → Publier → [WOW Reveal] → Hub / Distribution / Scanner
```

## Critères de sortie Sprint 1

| Critère | Statut |
|---------|--------|
| Mother Card = objet central post-publish | ✅ |
| Animation premium reveal | ✅ |
| CTAs Hub / Distribution / Scanner | ✅ |
| 0 page technique à la publication | ✅ |
| 0 message froid « créée avec succès » générique | ✅ |

## Fichiers touchés

- `components/create/MotherCardPublishReveal.tsx` — créé
- `app/(tabs)/evenements/create/publish.tsx` — simplifié + reveal flow
- `design/motion-system.ts` — preset `publish-reveal`
