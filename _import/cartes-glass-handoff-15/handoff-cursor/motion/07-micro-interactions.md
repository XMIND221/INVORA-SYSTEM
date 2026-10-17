# 07 — Micro-interactions (150–220 ms)

Elles aident à comprendre sans se faire remarquer. Elles restent toujours plus discrètes que les quatre moments signature.

| Interaction | Animation | Durée · courbe |
|---|---|---|
| Appui sur un bouton | scale 1 → 0.98, opacity 1 → 0.92 à l'appui ; retour en spring firm au relâché | 90 · out / firm |
| Bouton → chargement | le libellé s'efface (opacity 1 → 0), puis le spinner apparaît ; la largeur du bouton ne change pas | 150 · out |
| Bouton → succès | spinner → libellé de succès (ex. « Envoyée ») + coche tracée | 180 · out |
| Bouton désactivé | opacity 0.45, sans animation | — |
| Ajout d'un invité | nouvelle ligne : hauteur 0 → h, opacity 0 → 1, translateY −6 → 0 ; fond cuivre 14 % → 0 | 180 · out (fond 220) |
| Insertion dans une liste | les lignes suivantes glissent (`LinearTransition`) | 200 · out |
| Suppression | opacity 1 → 0, puis hauteur → 0 | 160 · exit |
| Coche de confirmation | tracé 0 → 100 % + scale 0.8 → 1 | 180 · out / firm |
| Sélection (chip, carte) | transition de couleur du fond et du contour ; aucune taille ne change | 150 · out |
| Envoi WhatsApp | statut de la ligne « En attente » → « Envoyée » + coche, **uniquement après confirmation réelle** | 180 · out |

## Règles
- **Rendu initial des listes : aucune animation.** Seules les insertions après montage s'animent. Envelopper la liste dans `<LayoutAnimationConfig skipEntering>`.
- Pas de stagger sur les listes.
- Aucune micro-interaction ne dépasse 220 ms ni ne bloque le geste suivant.
- Jamais d'état « Envoyée » optimiste au toucher.
- Reduced motion : changements de couleur instantanés, insertion en fondu 120 ms sans déplacement.

## Exemple Reanimated
```tsx
<LayoutAnimationConfig skipEntering>
  {guests.map(g => (
    <Animated.View
      key={g.id}
      entering={FadeInDown.duration(180).withInitialValues({ opacity: 0, transform: [{ translateY: -6 }] })}
      exiting={FadeOut.duration(160)}
      layout={LinearTransition.duration(200)}
    >
      <GuestRow guest={g} />
    </Animated.View>
  ))}
</LayoutAnimationConfig>
```

## Critères de réussite
- Ouvrir une liste de 200 invités : rien ne bouge.
- Ajouter un invité : seule la nouvelle ligne apparaît ; les autres glissent d'une ligne.
- Un toucher rapide répété ne crée jamais d'animation en retard.
