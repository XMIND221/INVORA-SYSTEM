# INVORA — Motion « Cinematic Digital Access »

Dossier de conception motion à intégrer par Cursor. Il contient des spécifications et un aperçu de référence. Aucune ligne du code de l'application n'a été modifiée, testée ou auditée.

## Fichiers
- `00-tokens.md` + `motion-tokens.ts` : courbes, springs, durées, distances, couleurs, règles globales
- `01-publication.md` : publication réussie
- `02-wallet-pass.md` : révélation du pass (motion signature)
- `03-scan-accepte.md` : scanner, accès accepté
- `04-scan-refuse.md` : scanner, refusé + attente, réseau, erreur de lecture
- `05-guest-claim.md` : l'invitation arrive
- `06-haptiques.md`
- `07-micro-interactions.md`
- `08-transitions-etapes.md`
- Aperçu animé : `INVORA Motion Signature.dc.html` (dans le projet de design). Référence visuelle uniquement, avec ralenti 0,5× / 0,25× et mode « réduire les animations ».

## Grammaire du mouvement
1. **L'axe.** Le symbole INVORA est un axe central entre deux arcs ouverts. Ce qui est *révélé* (sceau, pass) s'ouvre depuis l'axe vers l'extérieur. Ce qui *se pose* (publication, réception) se déplace verticalement. La navigation (étapes) et le refus sont horizontaux.
2. **Le foil.** Un seul reflet cuivre → ivoire, réservé à deux moments : l'ouverture du pass et la réclamation confirmée (le pass devient le vôtre). Nulle part ailleurs.
3. **Le résultat d'abord.** Dans le scanner, couleur, forme et libellé sont visibles dès la première frame. L'animation confirme ; elle ne retarde jamais l'information.
4. **Jamais bloquant.** Aucune animation ne désactive un bouton, un champ ou le scan suivant.
5. **Une seule fois.** Chaque séquence joue une fois par événement métier (clé d'idempotence), jamais à chaque rendu, retour d'onglet ou navigation arrière.

## Hiérarchie
- Signature (500–900 ms) : publication, pass, réception
- Confirmation (250–500 ms) : scan accepté / refusé
- Discret (150–280 ms) : micro-interactions, étapes
- Aucun : accueil, administration, graphiques, onglets, navigation ordinaire, rendu initial des listes

## Ordre d'intégration conseillé
1. `motion-tokens.ts` + lecture de « réduire les animations »
2. Scanner (03, 04) : le plus critique sur le terrain
3. Wallet (02)
4. Publication (01)
5. Guest Claim (05)
6. Haptiques (06)
7. Micro-interactions (07)
8. Étapes (08)

## Hypothèses techniques
Projet Expo / React Native. Les exemples utilisent `react-native-reanimated` v3, `react-native-svg` et `expo-haptics`. Si le projet utilise d'autres librairies, conserver les valeurs (durées, courbes, distances, ordre) et adapter l'API. Ne jamais modifier les libellés, routes, QR, tokens ni la logique métier.
