# INVORA — Cartes pour Expo / React Native

Cette bibliothèque réutilise **exactement** la même couche de données que la
version web :

- `src/lib/invora/types.ts`
- `src/lib/invora/universes.ts`  (6 univers d'événement)
- `src/lib/invora/roles.ts`      (13 rôles d'accès + 6 billets, + générateurs UID/titulaires)

Ces fichiers sont du TypeScript pur (aucune dépendance web) et se copient tels
quels dans votre projet Expo.

## Dépendances Expo

```bash
npx expo install react-native-svg expo-linear-gradient
# polices (équivalent @fontsource côté web)
npx expo install @expo-google-fonts/space-grotesk @expo-google-fonts/inter @expo-google-fonts/jetbrains-mono expo-font
```

## Utilisation

```tsx
import { InvoraCardNative } from "@/native/InvoraCard";
import { UNIVERSES } from "@/lib/invora/universes";
import { ACCESS_CARDS } from "@/lib/invora/roles";
import { buildNativeModel } from "@/native/InvoraCard";

const model = buildNativeModel(ACCESS_CARDS[1], UNIVERSES.gala, true); // VIP × Gala

<InvoraCardNative model={model} />
```

## Notes de portage

- Les dégradés CSS deviennent `<LinearGradient>` (expo-linear-gradient).
- Le QR et le code-barres sont rendus en `react-native-svg` (même algorithme
  déterministe que le web → même visuel).
- Les animations web (foil sweep, holo shift, shine, scanline) se reproduisent
  avec `react-native-reanimated` ou `Animated`; le squelette ci-dessous expose
  les zones à animer (voir commentaires `// ANIM`).
- `buildNativeModel` est identique à `buildModel` côté web.

Le fichier `InvoraCard.tsx` est volontairement marqué `@ts-nocheck` pour ne pas
être typé par le build web (react-native n'y est pas installé). Dans votre
projet Expo, retirez cette ligne.
