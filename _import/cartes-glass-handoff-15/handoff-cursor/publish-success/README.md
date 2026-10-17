# INVORA — Cinematic Success Reveal (écran « Publié ») · Handoff Cursor

## Contenu du dossier
- `reference/publish-success-animation.html` : **l'animation de référence**. Ouvre-la dans un navigateur (bouton Rejouer). C'est le rendu à reproduire.
- `components/publishSuccessMotion.ts` : tous les timings, springs, easings et couleurs (à fusionner dans `design/motion-system.ts`).
- `components/PublishPassage.tsx` : overlay « passage » prêt à l'emploi (portail qui s'ouvre, faisceau, onde, halo). Native driver.
- `components/AnimatedCheck.tsx` : coche du badge dessinée.
- `components/PublishProgress.tsx` : fil Création ✓ — Publication ✓ — Invités. **Optionnel, à valider.**

Dépendances : `react-native-svg` (déjà présent dans la plupart des projets Expo). `expo-haptics` facultatif.

## Partition (≈ 2 s, jouée une fois)
| ms | Élément | Mouvement |
|---|---|---|
| 0 → 860 | Symbole INVORA (PublishPassage) | apparaît, l'axe s'allume, les arcs s'écartent, puis traversée (scale ↑, opacité → 0) |
| 300 → 760 | Faisceau | traverse l'axe de bas en haut |
| 500 | Franchissement | onde cuivre + haptique « success » |
| 620 | Badge « Publié » | translateY −28 → 0 (spring), opacité ; coche 760 → 1020 |
| 720 | Titre | translateY −16 → 0 |
| 800 | Ajouter les contacts / invités | translateY −12 → 0 |
| 880 | Piloter mon événement | translateY −10 → 0 |
| 980 → 1900 | Fil de progression (optionnel) | segment → « Invités » s'allume |

Spring : `damping 20, stiffness 190, mass 0.9, overshootClamping: true` (aucun rebond). Opacités 320 ms `Easing.out(Easing.cubic)`.
Web et « Réduire les animations » : état final immédiat, overlay non rendu.

## Intégration
1. Copier `components/*` dans `apps/mobile/components/ux/publish-success/` (ou fusionner le preset dans `motion-system.ts` et ajuster les imports).
2. `MotionEnter` : ajout **rétrocompatible** de props optionnelles `fromY` (négatif autorisé), `delay`, `spring`. Sans elles, comportement actuel inchangé.
   ```tsx
   const skip = Platform.OS === 'web' || reduceMotion;
   const opacity = useRef(new Animated.Value(skip ? 1 : 0)).current;
   const translateY = useRef(new Animated.Value(skip ? 0 : (fromY ?? DEFAULT_FROM_Y))).current;
   // si `spring` fourni : Animated.parallel([spring(translateY → 0, { delay, ...spring, useNativeDriver: true }),
   //                                         timing(opacity → 1, { delay, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true })])
   // sinon : l'animation existante, inchangée
   ```
3. `CreatePublishSuccessScreen` (`screens/invora/create.tsx`) :
   ```tsx
   const P = PUBLISH_SUCCESS_TOP;
   <PublishPassage centerY={/* centre du badge */} onCross={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)} />
   <MotionEnter fromY={P.steps.badge.fromY} delay={P.steps.badge.delay} spring={P.spring}>{/* badge existant, avec <AnimatedCheck /> à la place de l'icône */}</MotionEnter>
   <MotionEnter fromY={P.steps.title.fromY} delay={P.steps.title.delay} spring={P.spring}>{/* titre existant */}</MotionEnter>
   <MotionEnter fromY={P.steps.primary.fromY} delay={P.steps.primary.delay} spring={P.spring}>{/* → mesAccesHref(id, { tab: 'guests' }) */}</MotionEnter>
   <MotionEnter fromY={P.steps.pilot.fromY} delay={P.steps.pilot.delay} spring={P.spring}>{/* → `/(tabs)/evenements/${id}` */}</MotionEnter>
   ```
   `PublishPassage` en premier enfant de l'écran, en overlay : il ne déplace rien.

## Ne pas toucher
Libellés, destinations, variantes de boutons, `MobileShell`, navbar, thème global, règles de publication, sécurité/confidentialité, `_import/`, Mother Card ZIP, `MotherCardPublishReveal`, `OfficialAccessPass`, cadre téléphone Web. Aucun commit, push, ni envoi WhatsApp/SMS.

## Vérifications
1. `npx tsc --noEmit` dans `apps/mobile`.
2. Autres écrans utilisant `MotionEnter` inchangés.
3. Web : tout visible immédiatement.
4. Les 2 boutons ouvrent leurs routes d'origine.
5. Expo Go iPhone + Android (fluidité, haptique) si le serveur LAN tourne ; sinon le dire clairement.

## Prompt à coller dans Cursor
> Lis `handoff-cursor/publish-success/README.md` et ouvre `reference/publish-success-animation.html` pour voir le rendu attendu. Intègre l'animation sur `CreatePublishSuccessScreen` (apps/mobile/screens/invora/create.tsx) avec les composants fournis dans `components/` : fusionne le preset dans `design/motion-system.ts`, ajoute à `MotionEnter` les props optionnelles rétrocompatibles `fromY`/`delay`/`spring`, monte `PublishPassage` en overlay et `AnimatedCheck` dans le badge. Ne change aucun texte, route, variante ni layout. `PublishProgress` est optionnel : demande-moi avant de l'ajouter. Vérifie la compilation TypeScript, que les autres animations sont intactes, que le Web affiche l'état final, et dis précisément ce que tu as testé ou non.
