# INVORA — QR circulaire · Pack d'intégration Cursor (v1)

Un **vrai QR code** au centre (ISO 18004, correction **H**), entouré de points décoratifs jusqu'au bord du disque ivoire. Les scanners ne lisent que le carré central ; le reste est de l'ornement.
Référence visuelle exacte : ouvrir `INVORA QR Circulaire.dc.html` dans le navigateur (le test de lecture tourne en direct).

## 1. Contenu
```
qr-circulaire/
├─ README.md               ← ce fichier
├─ PROMPT-CURSOR.md        ← message à coller dans Cursor
├─ apercu.png              ← rendu de référence
└─ code/
   ├─ circularQr.ts        ← géométrie pure (paths SVG), aucune UI
   └─ InvoraCircularQR.tsx ← composant react-native-svg (iOS, Android, web)
```

## 2. Dépendances
- `qrcode-generator` (pur JS, sans dépendance, types inclus) : `npm i qrcode-generator`
- `react-native-svg` (déjà présent pour le pass).
Rien d'autre. Ne pas utiliser une autre lib QR pour ce composant : l'algorithme et la maquette reposent sur celle-ci.

## 3. Intégration dans le pass (AccessPass)
Le pass dessine déjà le disque ivoire (`qrDisc` : 184 pt, anneau 3 pt `t.ink`, fond `INK.qrPaper`). Le QR circulaire remplit l'intérieur de ce disque.

1. Copier `code/` dans `components/access/qr/` (ou à côté de `AccessPass.tsx`).
2. Là où `PassData` est construit, passer :
   ```tsx
   qr: <InvoraCircularQR value={pass.qrToken} size={178} paper={null} />
   ```
   `value` = **le token existant du pass, sans aucune modification**. `paper={null}` car le disque ivoire est déjà dessiné par `qrDisc`.
3. Dans `AccessPass.tsx`, ligne du disque, retirer le conteneur carré de 118 pt :
   ```tsx
   // avant
   <View style={{ width: QR_SIZE, height: QR_SIZE, alignItems: 'center', justifyContent: 'center' }}>{data.qr}</View>
   // après
   {data.qr}
   ```
   `qrDisc` a déjà `overflow` arrondi via `borderRadius` ; ajouter `overflow: 'hidden'` à `s.qrDisc` si besoin.
4. Ailleurs (liste, partage, wallet) : `<InvoraCircularQR value={token} size={160} />` — le composant dessine alors son propre disque ivoire.

## 4. Options
| Prop | Défaut | Rôle |
| --- | --- | --- |
| `eyes` | `'round'` | Repères en cercles concentriques ; `'rounded'` = carrés arrondis |
| `ornament` | `'ink'` | Points décoratifs encre ; `'copper'` = cuivre `#E2A386` |
| `symbol` | `'ink'` | Symbole INVORA au centre ; `'copper'` ou `'none'` |
| `quietBand` | `0` | `1` = un module vide autour du carré (prudence maximale, l'ornement recule) |

## 5. Règles de lisibilité (ne pas casser)
- **Encre `#0B0E13` sur ivoire `#F6F4EF`** pour les données et les repères. Jamais de QR clair sur fond sombre, jamais de dégradé ni de reflet sur le disque.
- **Correction H** obligatoire tant que le symbole central est affiché.
- **Motifs d'alignement pleins** (déjà géré) : dessinés en points, ils empêchent la lecture.
- **2 modules vides autour des 3 repères** (déjà géré).
- Le symbole central est désactivé automatiquement en version ≥ 7 (token long) : un motif d'alignement occupe alors le centre.
- **Taille** : 120 pt minimum à l'écran pour un token court (≤ 44 caractères, version ≤ 5) ; 184 pt et plus pour un token long. Impression : 30 mm minimum.
- L'anneau pointillé peut tourner (30 s), **pas le disque** : le QR reste fixe et net. Aucune animation après l'ouverture du pass (cf. `motion/02-wallet-pass.md`).

## 6. Tests faits sur la maquette (décodeur jsQR, rendu 1×)
| Token | Version | 382 · 184 · 138 · 104 pt |
| --- | --- | --- |
| `INVORA:PASS:INV-4284:VIP:7Q2KX9MD` | 4 | lu · lu · lu · lu |
| `https://invora.app/p/AB12CD` | 4 | lu · lu · lu · lu |
| URL longue (≈ 75 car.) | 8 | lu · 184 pt mini sur écran 1× |
Toutes les variantes (yeux ronds/arrondis, symbole, bande calme) donnent le même résultat.

## 7. Ne pas toucher
Le token, sa génération, la logique de scan et de validation, `OfficialAccessPass`, les routes, la navbar. Pas de commit/push automatique.

## 8. Vérification
- [ ] Le pass affiche le QR circulaire identique à `INVORA QR Circulaire.dc.html`.
- [ ] Appareil photo iPhone : lecture immédiate à 212 pt, luminosité normale.
- [ ] Google Lens / appareil photo Android : idem.
- [ ] Scanner INVORA (expo-camera) : lecture et validation du pass inchangées.
- [ ] Token long réel de l'app testé (voir la version affichée dans la maquette en collant le token).
- [ ] `tsc --noEmit` sans erreur sur les fichiers ajoutés.
