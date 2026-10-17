# 02 — Wallet · Révélation du pass (motion signature)

**Objectif :** présenter le pass comme un objet numérique premium, utilisable immédiatement.

## Séquence
- **A. Apparition :** le pass monte de 24 px, se redresse (rotateX 8° → 0) et se pose.
- **B. Sceau :** le symbole officiel s'ouvre depuis son axe central vers les deux arcs.
- **C. Reflet :** un foil cuivre → ivoire traverse la surface en diagonale, une seule fois, sous les données.
- **D. Profondeur :** l'ombre se dépose ; la carte prend de l'épaisseur.

## Calques (du bas vers le haut)
1. Ombre (vue séparée)
2. Fond du pass
3. **Reflet**
4. Contenu : sceau, textes, QR

Le reflet passe sous le contenu, il ne peut donc jamais masquer le QR ni les informations.

## Chronologie
| t (ms) | Élément | Propriété | Départ → Arrivée | Courbe |
|---|---|---|---|---|
| 0–520 | Pass | translateY · opacity · scale · rotateX | 24 → 0 · 0 → 1 · 0.97 → 1 · 8° → 0° | spring soft (perspective 1000) |
| 0–520 | Ombre | opacity · translateY | 0 → 0.35 · 30 → 18 | out 520 |
| 180–520 | Sceau | masque horizontal centré | largeur visible 0 → 100 % · opacity 0.4 → 1 | inOut 340 |
| 460–820 | Reflet | translateX · opacity | −180 % → +330 % de sa largeur · 0 → 1 (de 25 à 75 %) → 0 | inOut 360 |
| 820 | — | état stable, aucune boucle | | |

- **Reflet :** bande de 45 % de la largeur du pass, inclinée de 18°. Dégradé : transparent → ivoire 22 % (à 45 %) → cuivre 20 % (à 60 %) → transparent. Sur le Web, `mix-blend-mode: screen` est facultatif ; en natif, opacité simple.
- **Sceau :** utiliser l'asset officiel tel quel. Le masque est un conteneur centré en `overflow: hidden` dont la largeur passe de 0 à 100 % ; le symbole, de taille fixe, reste centré dedans. Ne pas redessiner ni découper le symbole.

## Lisibilité et usage
- Le QR et les textes ne suivent que l'opacité de la carte : contraste complet dès ≈ 240 ms. Aucun flou ni aucune déformation du QR après t = 520.
- Le pass est interactif dès t = 0 (luminosité, partage, plein écran).
- Aucune modification du QR, du token ni du contenu métier.

## Quand la jouer
- **Première ouverture d'un pass dans la session :** séquence complète (clé = `passId`).
- **Ouvertures suivantes :** phase A seule, raccourcie à 240 ms (out), sans sceau ni reflet.
- **Défilement dans un carrousel de pass :** aucune séquence ; la carte suit le geste.

## États
- **Chargement :** silhouette du pass (fond + contour), sans sceau, sans QR, sans shimmer.
- **Erreur de chargement :** message sous la silhouette, pas de séquence.
- **Pass révoqué ou expiré :** phase A seule, puis bandeau d'état. Jamais de reflet sur un pass invalide.

## Accessibilité et réduction
- Reduced motion : le pass et le sceau apparaissent en fondu (opacité 0 → 1, 150 ms), sans reflet ni rotation.
- Lecteur d'écran : annoncer « Pass {catégorie}, {événement}, {date}. QR code disponible. »

## Plateformes
- **iOS :** séquence complète.
- **Android :** `transform: [{ perspective: 1000 }, { translateY }, { rotateX }, { scale }]` dans cet ordre. En cas d'artefacts sur appareil d'entrée de gamme, retirer `rotateX`.
- **Web :** `perspective` sur le parent, reflet en `linear-gradient`.

## Intégration Cursor (Reanimated)
```tsx
const p = useSharedValue(0), seal = useSharedValue(0), sheen = useSharedValue(0);

useEffect(() => {
  if (alreadyPlayed(passId)) { p.value = withTiming(1, { duration: 240, easing: ease.out }); seal.value = 1; return; }
  if (reduced) { p.value = withTiming(1, { duration: 150 }); seal.value = withTiming(1, { duration: 150 }); return; }
  p.value = withSpring(1, spring.soft);
  seal.value = withDelay(180, withTiming(1, { duration: 340, easing: ease.inOut }));
  sheen.value = withDelay(460, withTiming(1, { duration: 360, easing: ease.inOut }));
  markPlayed(passId);
}, [passId]);

const card = useAnimatedStyle(() => ({
  opacity: Math.min(p.value, 1),
  transform: [
    { perspective: 1000 },
    { translateY: (1 - p.value) * 24 },
    { rotateX: `${(1 - p.value) * 8}deg` },
    { scale: 0.97 + 0.03 * p.value },
  ],
}));
const sealMask = useAnimatedStyle(() => ({ width: `${seal.value * 100}%`, opacity: 0.4 + 0.6 * seal.value }));
const band = useAnimatedStyle(() => ({
  opacity: interpolate(sheen.value, [0, 0.25, 0.75, 1], [0, 1, 1, 0]),
  transform: [{ translateX: interpolate(sheen.value, [0, 1], [-1.8, 3.3]) * bandWidth }, { rotate: '18deg' }],
}));
```

## Critères de réussite
- Le pass se pose sans rebond perceptible, sans frame où il paraît plat puis bascule.
- Le sceau s'ouvre du centre vers les côtés, de façon symétrique.
- Le reflet passe une seule fois, en un tiers de seconde environ, sans jamais couvrir le QR.
- Un scanner lit le QR dès 300 ms après l'ouverture.
- Avec la réduction des animations : fondu simple, aucun reflet.
