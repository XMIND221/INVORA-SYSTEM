# 08 — Transitions entre les étapes de création (≈ 260 ms)

## Chronologie
| t (ms) | Élément | Propriété | Départ → Arrivée | Courbe |
|---|---|---|---|---|
| 0–110 | Contenu sortant | translateX · opacity | 0 → −24 (avant) ou 0 → +24 (retour) · 1 → 0 | exit 110 |
| 80–260 | Contenu entrant | translateX · opacity | +24 → 0 (avant) ou −24 → 0 (retour) · 0 → 1 | out 180 |
| 0–280 | Barre de progression | scaleX (origine à gauche) | n/N → (n+1)/N | inOut 280 |
| 0–180 | Pastille d'étape | couleur ; étape terminée : coche tracée | | out 180 |

## Règles
- **Données conservées :** le formulaire vit au-dessus des étapes (state ou store). Seule la vue de l'étape s'anime ; ne jamais démonter le store.
- **Retour** (bouton, geste iOS, touche Android) : direction inversée, même durée.
- **Clavier :** le fermer au changement d'étape. Pas d'autofocus pendant la transition (autofocus après 280 ms si nécessaire).
- Pas de portail, pas de zoom, pas de 3D, pas d'haptique.
- Un double toucher rapide sur « Suivant » ne saute pas deux étapes : ignorer les touchers pendant 260 ms.
- **Reduced motion :** fondu croisé de 120 ms, barre mise à jour instantanément.

## Exemple Reanimated
```tsx
const enter = (dir: 1 | -1) => () => {
  'worklet';
  return {
    initialValues: { opacity: 0, transform: [{ translateX: 24 * dir }] },
    animations: {
      opacity: withDelay(80, withTiming(1, { duration: 180, easing: ease.out })),
      transform: [{ translateX: withDelay(80, withTiming(0, { duration: 180, easing: ease.out })) }],
    },
  };
};
const exit = (dir: 1 | -1) => () => {
  'worklet';
  return {
    initialValues: { opacity: 1, transform: [{ translateX: 0 }] },
    animations: {
      opacity: withTiming(0, { duration: 110, easing: ease.exit }),
      transform: [{ translateX: withTiming(-24 * dir, { duration: 110, easing: ease.exit }) }],
    },
  };
};

<Animated.View key={step} entering={enter(dir)} exiting={exit(dir)}>
  <StepContent step={step} form={form} />
</Animated.View>
```
Vérifier que les courbes importées de `motion-tokens.ts` sont utilisables dans un worklet ; sinon, déclarer `Easing.bezier(...)` directement dans le worklet.

## Critères de réussite
- Avancer puis revenir : les champs sont toujours remplis.
- Le sens du mouvement correspond au sens de la navigation.
- La transition est terminée en moins de 300 ms, sans zoom ni effet 3D.
