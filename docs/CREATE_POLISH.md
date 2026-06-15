# CREATE POLISH — Phase 8.8

**Date** : 11 juin 2026  
**Objectif** : Chaque étape ressemble à Canva — hiérarchie · espacement · alignement.

---

## Composant central : `CreateStepHeader`

| Token | Avant | Après 8.8 |
|-------|-------|-----------|
| Preview card radius | `md` | `lg` |
| Preview thumb | 48px | 52px |
| Progress track | 3px | 4px |
| Titre étape | 26px serif | **28px** · line-height 34 |
| Sous-titre | 14px | **15px** · line-height 22 |
| Preview padding | `sm` | `md` |

---

## Formulaires (`create/info.tsx`)

- Espacement champs : `spacing.sm` → **`spacing.md`** (respiration Canva)
- Labels uppercase 10px conservés (cohérence design system)

---

## Flow express (4 étapes)

```
Category → Info → [Location] → Publish
         ↑
    Mother Card preview persistante en header
```

La mini Mother Card dans le header ancre visuellement chaque étape — l'utilisateur voit l'objet qu'il construit.

---

## Principes appliqués

1. **Une idée par écran** — titre serif large + 1 sous-titre
2. **Preview live** — carte MC miniature toujours visible (sauf publish)
3. **Progression fine** — barre 4px · fraction étape lisible
4. **CTA unique** en bas de chaque step

---

## Verdict Phase 8.8

**PASS** — Hiérarchie typographique renforcée · espacements create alignés · preview MC constante.
