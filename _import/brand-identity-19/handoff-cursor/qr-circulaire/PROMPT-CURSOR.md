Colle ce message tel quel dans Cursor (avec le dossier `qr-circulaire/` à la racine du projet) :

---

Intègre le QR code circulaire INVORA en suivant exactement `qr-circulaire/README.md`.

1. Installe uniquement `qrcode-generator` (`npm i qrcode-generator`). `react-native-svg` est déjà présent ; sinon `npx expo install react-native-svg`.
2. Copie `qr-circulaire/code/circularQr.ts` et `qr-circulaire/code/InvoraCircularQR.tsx` dans `components/access/qr/` sans modifier l'algorithme (positions, tailles, motifs d'alignement pleins, zones vides autour des repères, correction 'H').
3. Dans `AccessPass.tsx`, remplace le conteneur carré de 118 pt autour de `{data.qr}` par `{data.qr}` seul, et ajoute `overflow: 'hidden'` à `s.qrDisc`.
4. Là où `PassData` est construit, passe `qr: <InvoraCircularQR value={TOKEN_EXISTANT} size={178} paper={null} />`, avec `TOKEN_EXISTANT` = la valeur que l'ancien composant QR encodait, sans aucune transformation.
5. Remplace aussi les autres affichages du QR du pass par `<InvoraCircularQR value={TOKEN_EXISTANT} size={160} />`.
6. Ne touche ni au token, ni au scanner, ni à la validation, ni aux routes, ni à `OfficialAccessPass`. Pas de commit/push.
7. Lance `npx tsc --noEmit` et corrige uniquement les erreurs des fichiers ajoutés ou modifiés.
8. Dis-moi la longueur du token réel (nombre de caractères) et où tu as remplacé l'ancien QR.
