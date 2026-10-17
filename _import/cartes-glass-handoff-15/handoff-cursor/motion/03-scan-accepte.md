# 03 — Scanner · Accès accepté

**Objectif :** un « oui » lisible à trois mètres, en plein événement, en moins d'une demi-seconde.

## Règle métier
Le résultat vient du système (réponse serveur, ou validation hors ligne si le métier l'autorise). L'animation démarre **après** réception du verdict et ne valide jamais rien par elle-même.

## Séquence
1. **Frame 0 :** fond vert, icône, « ACCÈS VALIDÉ », nom et catégorie affichés immédiatement, sans fondu.
2. Le sceau de confirmation s'ouvre : un anneau ivoire cerclé de cuivre passe de 60 % à 100 %.
3. La coche se trace.
4. Une ligne de validation cuivre → ivoire fait le tour de la carte résultat.
5. Stable à 420 ms ; la ligne reste visible à 45 %.

## Chronologie
| t (ms) | Élément | Propriété | Départ → Arrivée | Courbe |
|---|---|---|---|---|
| 0 | Carte résultat (fond, libellés) | aucune | affichée pleine | — |
| 0–300 | Anneau du sceau | scale · opacity | 0.6 → 1 · 0 → 1 | spring firm |
| 60–300 | Coche | tracé | 0 → 100 % | out 240 |
| 120–420 | Contour de validation | tracé du périmètre | 0 → 100 % | inOut 300 |
| 420–640 | Contour | opacity | 1 → 0.45 | out 220 |

- **Couleurs :** fond #17834F, texte #FFFFFF (contraste 4,9:1), anneau ivoire #F4EFE6, liseré et contour cuivre #D98A4A → ivoire.
- **Contenu (données métier, inchangées) :** « ACCÈS VALIDÉ », nom, catégorie (VIP…), zone ou porte, heure.

## Après le verdict
- **Retour au mode scan :** délai fixé par le métier (1 500 ms recommandé) ou toucher « Suivant ». La carte résultat descend de 12 px et s'efface en 160 ms (exit).
- **Nouveau scan pendant l'animation :** il remplace immédiatement le résultat. Annuler l'animation en cours, sans file d'attente.

## Haptique
`Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)` à t = 0, une fois par `scanId`.

## Accessibilité et réduction
- Reduced motion : aucune animation ; carte, sceau et coche affichés pleins.
- Lecteur d'écran : annonce assertive « Accès validé, {nom}, {catégorie} ».
- Le sens ne repose pas que sur la couleur : forme ronde, coche et libellé.

## Plateformes
- iOS et Android : identiques ; coche et contour via `react-native-svg` + `useAnimatedProps` sur `strokeDashoffset`.
- Web : `stroke-dashoffset` en CSS ou Reanimated web.

## Intégration Cursor
- Clé de rendu = `scanId` : chaque nouveau verdict remonte la carte et relance la séquence.
- Périmètre du contour (rectangle arrondi de largeur w, hauteur h, rayon r) : `2·(w + h) − 8r + 2πr`. Mettre `strokeDasharray = périmètre`, puis animer `strokeDashoffset` de `périmètre` à 0.
- Coche (chemin `M5 12 l5 5 9-10` dans un viewBox 24) : longueur ≈ 21.

## Critères de réussite
- Le vert et « ACCÈS VALIDÉ » sont visibles dès la première frame.
- La séquence entière se termine avant 500 ms.
- Deux scans rapides consécutifs n'empilent pas d'animations.
