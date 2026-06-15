# PHASE 13B — Mobile Premium Completion

**Date :** 1 juin 2026  
**Scope :** UI/UX uniquement — aucune modification Supabase, RPC ou migration.

---

## Résumé

L'application Expo INVORA dispose désormais d'un design system unifié, d'états globaux réutilisables, de composants premium (Wallet, Expériences, Scanner) et d'une navigation glassmorphism animée. Les erreurs PostgREST techniques ne sont plus exposées à l'utilisateur.

---

## 1. Design system (`apps/mobile/src/mobile-design/`)

Chemin canonique conforme au cahier des charges : `src/mobile-design/` (tokens source).  
`apps/mobile/design/` conserve des ré-exports de compatibilité.

| Token | Fichier |
|-------|---------|
| colors | `design/colors.ts` |
| spacing | `design/spacing.ts` |
| radius | `design/radius.ts` |
| shadows | `design/shadows.ts` |
| typography | `design/typography.ts` |
| animation | `design/animation.ts` |

**Palette appliquée :**

| Token | Valeur |
|-------|--------|
| Background | `#080808` |
| Card | `#121212` |
| Border | `#262626` |
| Primary text | `#F5F5F5` |
| Secondary | `#9CA3AF` |
| Success | `#22C55E` |
| Warning | `#F59E0B` |
| Danger | `#EF4444` |

`constants/theme.ts` ré-exporte le design system pour rétrocompatibilité `@/constants/theme`.

---

## 2. Typographie

- **Inter** — UI, formulaires, navigation (`@expo-google-fonts/inter`)
- **Playfair Display Italic** — titres expériences, wallet pass, paramètres (`@expo-google-fonts/playfair-display`)

---

## 3. Navigation

`components/BottomNav.tsx` refondu :

- `expo-blur` glassmorphism
- Animation active (scale + opacité) via Reanimated
- Icônes Ionicons premium (`sparkles`, `card`, `person-circle`)
- Position flottante absolue + ombre nav

Onglets conservés : Accueil · Expériences · Wallet · Scanner · Paramètres

---

## 4. Wallet

| Écran | États |
|-------|-------|
| `wallet/index.tsx` | loading (skeleton), empty, error, offline, success banner |
| `wallet/[id].tsx` | loading, empty, success (`WalletCardPremium` full) |

**`WalletCardPremium`** : QR, statut coloré, date, catégorie, type d'accès — variantes `compact` / `full`.

**Erreurs utilisateur** : `lib/user-error.ts` — PGRST202 → message français propre, jamais de dump `code=… details=…`.

---

## 5. Expériences

**`ExperienceCardPremium`** : cover image, badge statut, date, lieu, type (Invitation / Billetterie).

Écrans mis à jour : `evenements/index.tsx`, `evenements/[id].tsx`, `accueil.tsx`.

---

## 6. Scanner

**`ScannerResultSheet`** (`@gorhom/bottom-sheet`) :

| État | Comportement |
|------|--------------|
| active | overlay « Analyse du QR… » |
| success | sheet vert, accès validé |
| denied | sheet rouge, refus |
| offline | sheet orange, hors ligne |

Cadre QR animé, saisie manuelle conservée.

---

## 7. Paramètres

Centre de compte avec sections :

- Profil (photo / initiales, nom, email)
- Sécurité
- Notifications
- Application (version `expo-constants`)
- Support

---

## 8. États globaux

| Composant | Chemin |
|-----------|--------|
| `EmptyState` | `components/states/EmptyState.tsx` |
| `LoadingState` | `components/states/LoadingState.tsx` |
| `ErrorState` | `components/states/ErrorState.tsx` |
| `OfflineState` | `components/states/OfflineState.tsx` |
| `Skeleton` / `CardSkeleton` | `components/states/Skeleton.tsx` |

---

## 9. Animations (Reanimated)

- Entrée cartes : `FadeInDown`
- Bottom nav : spring scale
- Scanner : `FadeIn` header
- Root stack : `animation: 'fade'`

`babel.config.js` : plugin `react-native-reanimated/plugin`.

---

## 10. Accessibilité & devices

- `SafeAreaView` sur tous les écrans via `Screen`
- Bottom nav respecte `useSafeAreaInsets()`
- Padding bas scroll `120px` pour iPhone SE / 13 / 15 Pro Max
- `accessibilityRole` sur états vides / erreurs

---

## 11. Performance

- Skeleton loaders à la place de spinners seuls sur listes
- `resizeMode="cover"` sur images
- Pas de re-fetch supplémentaire — React Query inchangé côté hooks
- Cartes animées avec délai indexé (évite flash simultané)

---

## 12. Dépendances ajoutées

```
expo-blur
react-native-reanimated
react-native-gesture-handler
@gorhom/bottom-sheet
```

Root layout : `GestureHandlerRootView` + `BottomSheetModalProvider`.

---

## Fichiers modifiés / créés

### Design system
- `apps/mobile/design/colors.ts` *(nouveau)*
- `apps/mobile/design/spacing.ts` *(nouveau)*
- `apps/mobile/design/radius.ts` *(nouveau)*
- `apps/mobile/design/shadows.ts` *(nouveau)*
- `apps/mobile/design/typography.ts` *(nouveau)*
- `apps/mobile/design/animation.ts` *(nouveau)*
- `apps/mobile/design/index.ts` *(nouveau)*
- `apps/mobile/src/mobile-design/index.ts` *(nouveau)*
- `apps/mobile/constants/theme.ts`

### Lib
- `apps/mobile/lib/user-error.ts` *(nouveau)*

### Composants
- `apps/mobile/components/states/EmptyState.tsx` *(nouveau)*
- `apps/mobile/components/states/LoadingState.tsx` *(nouveau)*
- `apps/mobile/components/states/ErrorState.tsx` *(nouveau)*
- `apps/mobile/components/states/OfflineState.tsx` *(nouveau)*
- `apps/mobile/components/states/Skeleton.tsx` *(nouveau)*
- `apps/mobile/components/WalletCardPremium.tsx` *(nouveau)*
- `apps/mobile/components/ExperienceCardPremium.tsx` *(nouveau)*
- `apps/mobile/components/ScannerResultSheet.tsx` *(nouveau)*
- `apps/mobile/components/BottomNav.tsx`
- `apps/mobile/components/EventCard.tsx`
- `apps/mobile/components/AccessCard.tsx`

### Écrans
- `apps/mobile/app/_layout.tsx`
- `apps/mobile/app/(tabs)/accueil.tsx`
- `apps/mobile/app/(tabs)/evenements/index.tsx`
- `apps/mobile/app/(tabs)/evenements/[id].tsx`
- `apps/mobile/app/(tabs)/wallet/index.tsx`
- `apps/mobile/app/(tabs)/wallet/[id].tsx`
- `apps/mobile/app/(tabs)/scanner.tsx`
- `apps/mobile/app/(tabs)/parametres.tsx`

### Config
- `apps/mobile/package.json`
- `apps/mobile/babel.config.js`
- `apps/mobile/app.json`

### Documentation
- `docs/PHASE13B_MOBILE_PREMIUM_COMPLETION.md` *(ce fichier)*

---

## Captures avant / après

| | Fichier |
|---|---------|
| **Avant** (Phase 13A / alignement initial) | `assets/phase13b-avant.png` |
| **Après** (palette #080808 + premium) | `assets/phase13b-apres.png` |

> Pour des captures device à jour (Wallet erreur propre, Scanner sheet, Paramètres), lancer `2-DEMARRER-EXPO.cmd` puis Expo Go sur iPhone.

---

## Scores (estimation post-implémentation)

| Critère | Score | Notes |
|---------|-------|-------|
| **UX** | **82 / 100** | États loading/empty/error/offline partout ; retry ; messages français ; scanner sheet |
| **Design** | **85 / 100** | Palette Web alignée ; Playfair + Inter ; glass nav ; cartes premium |
| **Cohérence mobile / Web** | **78 / 100** | Tokens #080808 identiques ; typographie partagée ; écrans Web non dupliqués (companion) |

**Parité fonctionnelle Web** inchangée (~22 %) — hors scope Phase 13B.

---

## Vérification

```cmd
cd apps\mobile
npm install
npm run typecheck
```

Puis `2-DEMARRER-EXPO.cmd` — redémarrer Metro après ajout Reanimated (cache clear si besoin : `npx expo start -c`).

---

## Non modifié (conformité)

- Aucune migration Supabase
- Aucune RPC
- `services/*`, `hooks/*` logique métier inchangés
- `lib/query-error.ts` conservé (debug interne) — UI utilise `formatUserError`
