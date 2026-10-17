# Affiches Glass — intégration pas à pas (Cursor)

1. Copier `images/` et `brand/` dans `apps/mobile/assets/invora-glass/`, puis `cartes-glass.json` et `code/` dans `apps/mobile/features/glass/` (adapter les imports relatifs).
2. Dépendances : `expo-linear-gradient`, `expo-image`, `react-native-view-shot`, `expo-sharing`. Installer celles qui manquent avec `npx expo install`.
3. Polices : Geist (400/600/700/800), Geist Mono (400/500), Cormorant Garamond 500 italique, via `@expo-google-fonts/*`. Si le projet les nomme autrement, remplacer les `fontFamily` dans `glass-poster.tsx`.
4. Remplir `code/assets-map.ts` : une ligne `require` par fichier d'`images/types/` et de `brand/`.
5. Rendre `<GlassPoster typeId event moment format assets={glassAsset} />` dans un conteneur hors écran, puis appeler `sharePoster(ref, format)` depuis le bouton « Partager l'affiche ».
6. Comparer chaque rendu à `apercus/` et `apercus/53-types/`. Écarts acceptés en React Native : la lueur radiale devient un dégradé linéaire, l'ombre intérieure devient une bordure haute claire.

## Exemple d'appel
```tsx
<GlassPoster
  typeId="mariage"
  moment="annonce"
  format="story"
  assets={glassAsset}
  event={{ titre: 'Sarah & Karim', organisateur: 'Les familles Diallo & Ndiaye', date: '2026-11-14', heure: '17:00', lieu: 'Terrou-Bi, Dakar', slug: 'sarah-karim', photo: organizerPhotoUri }}
/>
```
Les 53 `typeId` et des exemples d'événement complets sont dans `cartes-glass.json` (`familles[].types[].id` et `.exemple`).

## Critères de réussite
- PNG exportés aux tailles exactes : 1080×1920, 1080×1350, 1200×630.
- Titre jamais coupé ; une seule ligne jusqu'à 16 caractères.
- DATE / HEURE / LIEU lisibles sur Nuit et sur Perle.
- Aucun QR, prix ni donnée d'accès sur l'affiche.
- La photo de l'organisateur, si elle existe, remplace la photo par défaut du type.

## Note
Ce code est une référence écrite à partir des maquettes. Il n'a pas été exécuté dans le projet : à valider sur Expo Go (iOS et Android).
