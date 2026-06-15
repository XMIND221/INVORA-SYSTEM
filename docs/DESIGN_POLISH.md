# DESIGN POLISH — Phase 8.8

**Date** : 11 juin 2026  
**Objectif** : Un seul langage visuel INVORA.

---

## Typographies

| Usage | Font | Taille 8.8 |
|-------|------|------------|
| Page title | Serif | 24–34px |
| Section eyebrow | Sans Medium | 9–10px · uppercase · tracking 1.4+ |
| Body | Sans | 14–15px |
| CTA labels | Sans SemiBold | via `CtaButton` |

---

## Espacements (`spacing` tokens)

- Champs formulaire : `md` (16)
- Sections : `md`–`lg`
- Compte menu rows : `sm + 2` (compact mais touchable 44px+)

---

## Cards

| Type | Radius | Border |
|------|--------|--------|
| Mother Card hero | `lg` | none (image) |
| Mother Card strip | `lg` | 1px border |
| Menu compte | `lg` | 1px border |
| Hub portal tile | `md` | 1px border |
| Create preview | `lg` | 1px border |

---

## Ombres & animations

- Hero cards : overlay gradient (pas de shadow lourde)
- `FadeInView` + `FLOW_MOTION` sur cartes MC et hub
- Pas de nouveau motion system — cohérence Phase 8

---

## États

| État | Composant | Polish 8.8 |
|------|-----------|------------|
| Vide | `HomeMotherCardOnboarding` · `PremiumEmptyState` | Mock MC réaliste |
| Chargement | `LoadingState skeleton` | count adapté (1 vs 2) |
| Erreur | `ErrorState` / `OfflineState` | inchangé · cohérent |

---

## Verdict Phase 8.8

**PASS** — Tokens existants appliqués uniformément · pas de nouvelle palette · renforcement serif/sans.
