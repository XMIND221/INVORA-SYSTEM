# 05 — Guest Claim · L'invitation arrive

**Objectif :** le geste inverse de la publication. L'organisateur a publié, l'invité reçoit. Le langage est celui du Wallet (sceau, foil), mais le pass **arrive vers l'invité** au lieu d'être découvert.

## Différences avec le Wallet
| | Wallet (02) | Guest Claim (05) |
|---|---|---|
| Direction | monte (+24 → 0) | descend vers soi (−40 → 0) |
| Échelle | 0.97 → 1 (grandit) | 1.04 → 1 (se pose) |
| Inclinaison | rotateX 8° → 0 | rotateX −6° → 0 |
| Reflet | à l'ouverture | uniquement quand la réclamation est confirmée |

## Séquence
1. Le pass arrive du haut et se pose.
2. Le sceau s'ouvre depuis l'axe.
3. Événement, date et organisateur apparaissent ligne par ligne.
4. Le bloc qui permet de poursuivre (champ + bouton) apparaît.
5. L'écran est stable et interactif.

À la confirmation serveur de la réclamation : le reflet traverse le pass, le QR se révèle, haptique Success.

## Chronologie
| t (ms) | Élément | Propriété | Départ → Arrivée | Courbe |
|---|---|---|---|---|
| 0–480 | Pass | translateY · scale · rotateX · opacity | −40 → 0 · 1.04 → 1 · −6° → 0 · 0 → 1 | spring soft |
| 200–520 | Sceau | masque central | 0 → 100 % | inOut 320 |
| 360–620 | Infos (3 lignes) | translateY · opacity | 8 → 0 · 0 → 1, stagger 60 | out 260 |
| 500–780 | Bloc de réclamation | translateY · opacity | 12 → 0 · 0 → 1 | out 280 |
| **c** = confirmation serveur | | | | |
| c+0 – c+360 | Reflet | balayage identique à 02 | | inOut 360 |
| c+80 – c+280 | QR | opacity · scale | 0 → 1 · 0.96 → 1 | out 200 |

## Sécurité
- Avant confirmation : aucune donnée nominative ni QR. À l'emplacement du QR : cadenas + « Votre QR apparaît après confirmation ».
- L'animation n'affiche que les données renvoyées par le serveur pour ce lien. Pass non attribué, déjà réclamé ou lien invalide : pas de séquence, écran d'état.
- Le formulaire est utilisable dès t = 0 : le focus clavier est possible pendant l'animation.

## États
- **Chargement du lien :** silhouette du pass.
- **Réclamation en cours :** bouton en état chargement (07).
- **Erreur :** message sous le champ, en simple fondu. Pas de secousse : ce n'est pas un refus d'accès.
- **Succès :** séquence de confirmation ci-dessus.

## Accessibilité et réduction
- Reduced motion : fondus de 150 ms, stagger 40 ms, aucun reflet ; le QR s'affiche directement à la confirmation.
- Lecteur d'écran : « Invitation reçue : {événement}, {date}. » puis, à la confirmation, « Pass confirmé. QR code disponible. »

## Plateformes
Mêmes remarques que 02 : ordre `perspective` puis transforms sur Android, `linear-gradient` pour le reflet sur le Web.

## Intégration Cursor
- Réutiliser les composants Sceau et Reflet de 02 ; seuls les paramètres d'arrivée changent.
- Le reflet est déclenché par le callback de succès de la réclamation, jamais par le montage de l'écran.

## Critères de réussite
- Sensation de « reçu » : le pass descend vers l'utilisateur ; il ne monte pas comme dans le Wallet.
- Le reflet n'apparaît qu'après la confirmation.
- Aucun QR n'est visible tant que la réclamation n'est pas confirmée.
