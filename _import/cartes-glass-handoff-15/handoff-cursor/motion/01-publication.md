# 01 — Publication réussie · « L'événement prend vie »

**Objectif :** confirmer la publication et conduire l'utilisateur vers le pilotage. La séquence est courte, descendante et posée.

## Séquence
Les quatre éléments descendent de quelques pixels et se posent l'un après l'autre, comme une page qui se compose. La coche du badge se trace.

Ordre : badge « Publié » → titre « Vos invitations sont prêtes. Elles restent privées. » → bouton « Ajouter les contacts / invités » → bouton « Piloter mon événement ».

## Chronologie (déclencheur : confirmation serveur « publié »)
| t (ms) | Élément | Propriété | Départ → Arrivée | Courbe |
|---|---|---|---|---|
| 0 | Badge « Publié » | translateY · opacity | −16 → 0 · 0 → 1 | spring soft |
| 120–340 | Coche du badge | tracé (strokeDashoffset) | 100 % → 0 | out 220 |
| 100 | Titre | translateY · opacity | −12 → 0 · 0 → 1 | spring soft |
| 200 | Bouton « Ajouter les contacts / invités » | translateY · opacity | −10 → 0 · 0 → 1 | spring soft |
| 300 | Bouton « Piloter mon événement » | translateY · opacity | −10 → 0 · 0 → 1 | spring soft |
| ≈ 640 | — | état stable | | |

Stagger : 100 ms. Haptique Success à t = 0 (voir 06).

## États
- **Publication en cours :** bouton de publication en état chargement (07). L'écran final n'est pas encore affiché.
- **Réussite :** la séquence joue une seule fois par publication (clé = `eventId` + `publishedAt`).
- **Erreur :** pas de séquence. L'utilisateur reste sur l'étape précédente avec le message d'erreur ; haptique Error.
- **Retour sur l'écran** (navigation arrière puis avant) : l'état final s'affiche directement, sans rejouer.

## Accessibilité et réduction
- Reduced motion : opacité 0 → 1 en 150 ms, stagger 40 ms, sans translation. La coche s'affiche pleine.
- Lecteur d'écran : annoncer « Événement publié. Vos invitations sont prêtes. Elles restent privées. »
- Les boutons sont actifs dès t = 0 : l'animation ne touche jamais `pointerEvents`.

## Plateformes
- iOS et Android : Reanimated sur le thread UI.
- Web : même code Reanimated, ou CSS équivalent avec les courbes de 00.

## Intégration Cursor
```tsx
const played = useRef(false);
const animate = !played.current;
useEffect(() => { played.current = true; }, []);

const enter = (delay: number, y: number) =>
  reduced
    ? FadeIn.duration(150).delay(delay * 0.4)
    : FadeInDown.delay(delay).springify().damping(20).stiffness(190)
        .withInitialValues({ opacity: 0, transform: [{ translateY: y }] });

<Animated.View entering={animate ? enter(0, -16) : undefined}>{badge}</Animated.View>
<Animated.View entering={animate ? enter(100, -12) : undefined}>{title}</Animated.View>
<Animated.View entering={animate ? enter(200, -10) : undefined}>{addContacts}</Animated.View>
<Animated.View entering={animate ? enter(300, -10) : undefined}>{pilot}</Animated.View>
```
- Coche : `react-native-svg` `Path` + `useAnimatedProps` sur `strokeDashoffset`, avec un délai de 120 ms.
- Ne modifier aucun libellé, aucune route, aucun handler.

## Critères de réussite
- Les quatre éléments arrivent bien du haut, dans l'ordre, sans rebond visible.
- La séquence est terminée en moins de 700 ms.
- On peut toucher un bouton pendant l'animation, et l'action part.
- Revenir sur l'écran ne rejoue pas la séquence.
