# INVORA — Types d'accès : tuiles + détail (pack Cursor)

## À dire à Cursor
> Intègre ce pack dans `apps/mobile`. Les 20 types d'accès et toutes leurs couleurs sont dans `access-types.json`. Réutilise le symbole INVORA officiel, les polices Geist déjà chargées et le composant QR existant du pass. Ne touche ni aux routes, ni à la logique métier des accès, ni à l'attribution existante.

## Contenu
- `access-types.json` : les 20 accès (ordre, nom, libellé, couleur, finition métal, icône en chemin SVG, description, zones, privilèges), les 6 finitions métal et le tracé de la « porte INVORA ».
- `code/accessTheme.ts` : calcule toutes les couleurs dérivées (fond, halo, contour, encre) à partir de la couleur du rôle. **Aucune couleur à écrire à la main.**
- `code/AccessTile.tsx` : la tuile (format 1,9:1).
- `code/AccessDetailSheet.tsx` : la feuille de détail qui s'ouvre au toucher.
- `code/AccessGridScreen.example.tsx` : exemple de grille avec navigation précédent / suivant.
- `apercus/` : la grille complète, la fiche détail VIP et les 20 tuiles en PNG, comme référence visuelle.

## Dépendances
`react-native-svg`, `expo-linear-gradient`, `expo-blur`, `expo-haptics` (standards Expo).

Deux composants à brancher sur l'existant (imports marqués ← dans le code) :
- `InvoraSymbol` : le symbole officiel (props `size`, `color`).
- `AccessQR` : le QR réel du pass, généré à partir du token signé. **Ne jamais afficher de faux QR en production.**

## Anatomie de la tuile (de l'arrière vers l'avant)
1. Fond dégradé à 125° : couleur du rôle mêlée au noir de nuit (88 % → 18 %).
2. Halo radial couleur du rôle, centré à 78 % / 42 %.
3. **Porte INVORA** : deux arcs ouverts et l'axe coupé du symbole, en dégradé vertical dans les teintes du rôle.
4. Emblème du rôle (icône Lucide, trait 1,2) en dégradé.
5. Voile sombre à gauche et en bas pour la lisibilité du texte.
6. **Découpe de ticket** à 54 % : ligne pointillée et 2 encoches rondes, exactement de la couleur du fond de l'écran.
7. Texte : symbole + « INVORA ACCESS », numéro, nom (22 pt), libellé (mono), bouton chevron.

Accès prestige en métal : VIP or · VVIP platine · Sponsor cuivre · Partenaire violet irisé · Jury or pâle · Autorité or institutionnel. Tous les autres en couleur unie.

## Feuille de détail
- Ouverture : spring douce (translateY 28 → 0, scale 0,97 → 1, opacité 0 → 1), environ 400 ms. Haptique `selection` à l'ouverture.
- Réduction des animations activée, ou Web : affichage direct, sans mouvement.
- Mobile : pass centré en haut, fiche en dessous, défilement. À partir de 820 pt de large : pass à gauche, fiche à droite.
- Contenu : nom, libellé, finition, description, zones autorisées, privilèges, rappel du contrôle au scan, boutons « Attribuer cet accès » et « Fermer ».
- Précédent / suivant pour parcourir les accès sans fermer.
- Fermeture : bouton ✕, bouton « Fermer », appui sur le fond, geste retour Android.
- « Attribuer cet accès » appelle le flux d'attribution existant. Ne pas en créer un nouveau.

## Critères de réussite
- Les 20 tuiles ont la même structure ; seuls la couleur, l'emblème et la finition changent.
- Le texte reste lisible sur toutes les tuiles, y compris les plus claires (VVIP, Jury).
- Les encoches de ticket ont exactement la couleur du fond.
- La feuille s'ouvre en moins d'une demi-seconde, sans saccade.
- Les zones et privilèges du JSON sont des exemples : si l'app a déjà ses propres données de zones, elles les remplacent.
