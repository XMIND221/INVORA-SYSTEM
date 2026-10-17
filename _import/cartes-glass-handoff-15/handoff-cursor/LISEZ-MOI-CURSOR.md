# INVORA — Pack d'intégration Cursor (complet)

Quatre lots indépendants. Chaque dossier a son README avec les valeurs exactes et les critères de réussite. Intégrer dans cet ordre, un lot par PR.

1. **`motion/`** : langage motion (`motion-tokens.ts`), publication réussie, ouverture du pass, scan accepté et refusé, réception d'invitation, haptiques, micro-interactions, transitions d'étapes. Cible : `apps/mobile/design/motion-system.ts` et les écrans concernés.
2. **`publish-success/`** : animation de l'écran de fin de création (`CreatePublishSuccessScreen`). Cible : `apps/mobile/screens/invora/create.tsx`.
3. **`couvertures-rideau/`** : couvertures des 8 catégories d'événements (16 images + `covers.json`). Cible : le sélecteur de type d'événement.
4. **`cartes-glass/`** : affiches sociales Glass (53 types, 4 moments, 3 formats), avec un composant React Native de référence et le partage. Lire `cartes-glass/INTEGRATION.md`. Cible : après publication, bouton « Partager l'affiche ».

## Règles communes
- Ne modifier ni les libellés, ni les routes, ni les règles métier, ni la sécurité, ni `OfficialAccessPass`, ni la Mother Card.
- Sur Web (`Platform.OS === 'web'`) et quand « Réduire les animations » est actif : afficher directement l'état final.
- Fond officiel `#0B0E13`, accents cuivre et ivoire. Sceau et wordmark : uniquement les SVG de `cartes-glass/brand/`.
- Les noms d'images finissent par `-3x` : renommer en `@3x` si le projet l'exige.
- Rien n'a été exécuté dans le code de l'app : vérifier chaque lot sur Expo Go (iOS et Android) avec ses critères.
