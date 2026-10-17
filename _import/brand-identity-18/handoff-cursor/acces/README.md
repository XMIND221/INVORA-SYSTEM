# INVORA — Types d'accès · Pack d'intégration Cursor (v3)

17 accès (9 invités + 8 équipe), une **tuile** par accès et un **pass vertical** qui s'ouvre au toucher.
Référence visuelle : `apercus/grille.png` (les 17 tuiles) + `apercus/tuiles/` (14 tuiles en gros plan). Pour le pass, ouvrir `INVORA Acces v3.dc.html` dans le navigateur et toucher une tuile : c'est la référence exacte. Source de vérité : `code/access-types.json`.

## 1. Contenu

```
acces/
├─ README.md                       ← ce fichier
├─ apercus/
│  ├─ grille.png                   ← écran complet (référence)
│  └─ tuiles/01-inv.png … 14-tec.png
├─ code/
│  ├─ access-types.json            ← 17 accès : textes, zones, privilèges, niveau, icône, tokens couleur
│  ├─ accessTheme.ts               ← types TS, couleurs, polices, timings
│  ├─ accessImages.ts              ← require() des 17 fonds
│  ├─ fonds/*.jpg                  ← 17 fonds (~900 px)
│  ├─ AccessTile.tsx               ← tuile de la grille
│  ├─ AccessPass.tsx               ← pass vertical (fiche détail)
│  ├─ AccessDetailSheet.tsx        ← modale : pass + zones + privilèges + actions
│  ├─ AccessGridScreen.example.tsx ← exemple de câblage (NE PAS créer de nouvelle route)
│  ├─ InvoraMark.tsx               ← ⚠️ placeholder du symbole → remplacer par l'officiel
│  └─ useReducedMotion.ts
└─ prompts/PROMPTS-ACCESS-SERIES.txt  ← pour régénérer les fonds en 2048 px plus tard
```

## 2. Dépendances (déjà présentes dans la plupart des apps Expo)
`expo-linear-gradient`, `react-native-svg`, `expo-haptics`, `react-native-safe-area-context`.
Installer seulement ce qui manque : `npx expo install expo-linear-gradient react-native-svg expo-haptics`.
Aucune autre lib (pas de Reanimated requis, pas de MaskedView, pas de Blur).

## 3. Étapes d'intégration
1. Copier `code/` dans le dossier composants de l'app (ex. `apps/mobile/components/access/`). Garder `fonds/` à côté de `accessImages.ts` ou corriger les chemins.
2. **Polices** : dans `accessTheme.ts > FONT`, mettre les noms de polices déjà chargées par l'app (Geist / Geist Mono).
3. **Symbole** : remplacer `InvoraMark` / `InvoraWordmark` par le symbole et le logotype officiels existants. Ne pas redessiner.
4. **Identifiants** : chaque accès a un `appId` (`invite`, `famille`, `vip`, `vvip`, `conferencier`, `formateur`, `jury`, `autorite`, `presse`, `organisation`, `securite`, `photographe`, `videaste`, `technique`, `partenaire`, `sponsor`, `benevole`). Aligner sur l'enum réel du code ; `ACCESS_BY_APP_ID[id]` donne le style d'un accès. Si `staff` et `organisation` existent séparément, les faire pointer tous les deux sur `org`.
5. **Écran** : brancher `AccessTile` + `AccessDetailSheet` dans l'écran d'accès existant (voir l'exemple). Ne pas changer les routes ni la navbar.
6. **Données du pass** : `getPassData(type)` doit renvoyer les vraies données du pass (événement, titulaire, série, statut). Le prop `qr` reçoit le **composant QR existant** de l'app (taille 118, couleur `#0B0E13`, fond `#F6F4EF`). Ne jamais générer ni modifier de token ici.
7. **Attribuer cet accès** : `onAssign` appelle le flux d'attribution existant.

## 4. Tuile — spécification
- Format `aspectRatio 1.55`, rayon 26, fond = `tokens.edge` (couleur du bord de l'image).
- Image à droite : hauteur 86 %, ratio 1.27, centrée verticalement, **jamais agrandie au-delà** ; fondu radial (centre 62 %/50 %, rayons 62 %/70 %, opaque à partir de 55 %) vers `tokens.edge`. C'est ce qui garde l'image nette.
- Voiles : bas `rgba(7,9,13,0→0.78)` (36 %→100 %), haut `rgba(7,9,13,0.5→0)` (0→26 %).
- Accès métalliques (VIP or, VVIP platine, Sponsor cuivre, Autorité or officiel, Partenaire irisé, Jury or pâle) : film `foil` à 14 % + reflet qui passe toutes les ~9 s, décalé par tuile. Pastille de finition en haut à droite.
- Haut : symbole 15 + « INVORA » (Geist Mono 10, espacement 2.4).
- Bas : panneau verre (gauche/droite/bas 12, rayon 18) : numéro (mono 12, `ink`), nom (Geist 700, 22), libellé (mono 10), chevron rond 36.
- Toucher : scale 0.98 + `Haptics.selectionAsync()`, puis ouverture du pass.
- Entrée : opacité 0→1 + translateY 28→0, 520 ms, `bezier(.2,.8,.2,1)`, décalage 55 ms par tuile.

## 5. Pass — spécification
Largeur 360 (ou largeur écran − 40). Bordure dégradée 1.5 px (`rimHi → rimLo → blanc 6 % → rimHi`), halo `ink`, fond `passBg` (3 arrêts : 0 / 38 % / 100 %).
Ordre : en-tête (symbole, INVORA, VERIFIED ACCESS, v1.0) → pastilles (libellé + ZONE) → icône 58 + nom (Geist 800, 32) + PASS N° → NIVEAU D'ACCÈS (5 barres, `LVL n · TIER`) → bloc Événement → Titulaire (initiales, nom, NOMINATIF) → QR rond 212 (halo, anneau pointillé qui tourne en 30 s, disque ivoire bordé 3 px `ink`) → SÉRIE / STATUT / SÉCURITÉ → pied (symbole, logotype, THE NEW ERA OF DIGITAL ACCESS).
Aucune inclinaison au survol ni au toucher : le texte et le QR restent parfaitement nets.

## 6. Mouvement & accessibilité
- `useReducedMotion` : coupe l'entrée des tuiles, le reflet et la rotation de l'anneau.
- Web : entrée affichée directement à l'état final ; `useNativeDriver` désactivé automatiquement (`ND`).
- Modale : fondu 260 ms + translateY 28→0 + scale 0.97→1 ; sortie 220 ms. Flèches précédent/suivant (haptique de sélection), bouton fermer 44 pt, retour Android = fermer.
- Contrastes : textes blancs ou `ink` sur fonds ≤ 12 % de luminance.

## 7. Ne pas toucher
Routes, navbar, thème global, logique métier des accès, tokens/QR, `OfficialAccessPass`, Mother Card, `_import/`. Pas de commit/push automatique.

## 8. Vérification
- [ ] Les 17 tuiles correspondent à `apercus/grille.png` (couleur, image nette, pastille métal).
- [ ] Le pass correspond à la maquette `INVORA Acces v3.dc.html` (VIP, VVIP, Invité, Presse, Organisation, Sécurité).
- [ ] Le QR affiché est celui de l'app et se scanne.
- [ ] Réduction des animations activée → aucune animation, tout visible.
- [ ] Web → tout visible immédiatement.
- [ ] `tsc --noEmit` sans erreur sur les fichiers ajoutés.

## 9. Fonds en HD (plus tard)
Les fonds actuels viennent d'une mosaïque (~300 px par case, accentués à ~900 px). Pour une netteté parfaite, générer chaque fond en 2048 px avec `prompts/PROMPTS-ACCESS-SERIES.txt` et remplacer les fichiers de `code/fonds/` à l'identique (mêmes noms).
