# Phase 13B — Alignement visuel INVORA Mobile

**Date :** 2026-06-01  
**Objectif :** Expo visuellement aligné sur `localhost:8080` (lovable.css)  
**Périmètre :** design uniquement — aucune nouvelle page, aucune logique métier

---

## Résumé

| Élément | Avant | Après |
|---------|-------|-------|
| Fond | `#0f172a` (slate bleu) | `#121212` (lovable background) |
| Accent | `#38bdf8` (bleu ciel) | **supprimé** — `primary` blanc `#fafafa` |
| Typo | Système | **Inter** + **Playfair Display** italic |
| EventCard | Liste horizontale plate | Carte portrait 4/5, dégradés, serif |
| AccessCard | Style basique bleu | Style **AccessPassCard** Web |
| Navigation | Tab bar plate | **BottomNav** pilule (lovable) |
| En-têtes | Titre 26px bold | **PageHeader** eyebrow + titre light |

---

## Captures avant / après

![Avant](../assets/phase13b-avant.png)

![Après](../assets/phase13b-apres.png)

---

## Fichiers modifiés

### Design system
- `apps/mobile/constants/theme.ts` — tokens lovable (couleurs, radius, typo)
- `apps/mobile/package.json` — deps fonts + linear-gradient
- `apps/mobile/package-lock.json`

### Composants
- `apps/mobile/components/PageHeader.tsx` — **nouveau**
- `apps/mobile/components/BottomNav.tsx` — **nouveau**
- `apps/mobile/components/EventCard.tsx` — refonte visuelle
- `apps/mobile/components/AccessCard.tsx` — refonte AccessPassCard
- `apps/mobile/components/Screen.tsx` — PageHeader + padding tab bar

### Layout & écrans (design only)
- `apps/mobile/app/_layout.tsx` — chargement Inter + Playfair
- `apps/mobile/app/(tabs)/_layout.tsx` — BottomNav custom
- `apps/mobile/app/(tabs)/accueil.tsx`
- `apps/mobile/app/(tabs)/evenements/index.tsx`
- `apps/mobile/app/(tabs)/evenements/[id].tsx`
- `apps/mobile/app/(tabs)/evenements/_layout.tsx`
- `apps/mobile/app/(tabs)/parametres.tsx`
- `apps/mobile/app/auth/login.tsx`
- `apps/mobile/app/auth/register.tsx`

### Non modifiés (conformément aux contraintes)
- `apps/mobile/app/(tabs)/wallet/**` — bénéficie des composants partagés (Screen, AccessCard, theme)
- `apps/mobile/app/(tabs)/scanner.tsx`
- `apps/mobile/components/ScannerResult.tsx`
- Services, hooks, Supabase

---

## Build

```bash
cd apps/mobile
npm run typecheck   # OK
npx expo start --offline --lan --port 8082
```

---

## Dépendances ajoutées

- `@expo-google-fonts/inter`
- `@expo-google-fonts/playfair-display`
- `expo-linear-gradient`
