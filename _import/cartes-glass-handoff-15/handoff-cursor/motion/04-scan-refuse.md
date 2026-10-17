# 04 — Scanner · Accès refusé + états intermédiaires

## Accès refusé
**Objectif :** un « non » aussi clair que le oui, mais avec une autre forme, une autre couleur et un autre mouvement.

**Séquence :** à la frame 0, fond rouge plein, icône, « ACCÈS REFUSÉ » et motif. Puis une seule secousse horizontale courte, la croix qui se trace, et l'écran se stabilise.

| t (ms) | Élément | Propriété | Départ → Arrivée | Courbe |
|---|---|---|---|---|
| 0 | Carte résultat | aucune | affichée pleine | — |
| 0–240 | Carte résultat | translateX | 0 → −8 → 6 → −3 → 0 (keyframes 0/25/50/75/100 %) | out 240 |
| 40–200 | Croix | tracé des 2 traits, l'un après l'autre | 0 → 100 % | out 160 |
| 320 | — | état stable | | |

- **Couleurs :** fond #C6363C, texte #FFFFFF (≈ 5:1).
- **Forme :** carré arrondi (et non un cercle) + croix.
- **Interdits :** flash, clignotement, secousse répétée.
- **Motifs (texte métier, inchangé) :** déjà utilisé (+ heure et porte), expiré, zone non autorisée, accès bloqué, invalide.
- **Haptique :** `notificationAsync(Error)` à t = 0, une fois par `scanId`.

## Vérification en cours (attente)
- N'apparaît que si le verdict n'est pas arrivé après 150 ms, pour éviter un clignotement.
- Fond neutre #151922, contour ivoire à 30 %, libellé « Vérification… ».
- Barre fine indéterminée ivoire (1 100 ms par passage, inOut). C'est la seule boucle autorisée de toute l'application.
- Ni vert ni rouge, aucune haptique.
- Au-delà du délai réseau défini par le métier : passer à l'état « Réseau indisponible ».

## Réseau indisponible
- Fond #2A2112, contour et icône ambre #F2A33A (wifi barré), libellé « Hors connexion — accès non vérifié ».
- Ce n'est ni un oui ni un non : jamais de vert, jamais de rouge, jamais de croix.
- Haptique `notificationAsync(Warning)` une fois par perte de connexion, pas à chaque scan.
- Si le métier prévoit une validation hors ligne : afficher l'état accepté (03) avec la mention « hors ligne » sous le nom.

## Erreur de lecture (QR illisible ou non INVORA)
- Pas de carte de résultat. Un message bref en haut du viseur : « QR illisible — rapprochez-vous ». Il apparaît en 150 ms (opacité 0 → 1) et disparaît après 1,5 s.
- Pas de rouge. Aucune haptique, ou `selectionAsync()` au maximum.

## Récapitulatif
| | Accepté | Refusé | Attente | Réseau |
|---|---|---|---|---|
| Couleur | vert | rouge | neutre | ambre |
| Forme | cercle + coche | carré arrondi + croix | barre | wifi barré |
| Mouvement | sceau qui s'ouvre + contour | une secousse | barre en boucle | fondu |
| Haptique | Success | Error | — | Warning (1×) |

## Accessibilité et réduction
- Reduced motion : ni secousse ni tracé, tout est affiché plein. La barre d'attente devient le libellé fixe « Vérification… ».
- Lecteur d'écran : annonces assertives pour « refusé » et « réseau indisponible ».

## Intégration Cursor
- Une seule machine d'états : `idle → checking → (accepted | refused | offline | unreadable) → idle`. L'animation dépend uniquement de l'état reçu.
- Annuler toute animation en cours à chaque changement d'état.
- Croix (`M6 6 L18 18 M18 6 L6 18`, viewBox 24) : longueur totale ≈ 34 ; `strokeDasharray 34`, offset 34 → 0.

## Critères de réussite
- Une personne qui ne voit pas les couleurs distingue « accepté » et « refusé » par la forme et le libellé.
- La secousse ne se répète jamais.
- L'état réseau n'est jamais confondu avec un refus.
