# iPhone iOS + Expo Go — sans ngrok

Quand le Wi-Fi de la box bloque le téléphone (timeout), utilisez le **partage de connexion du PC**.

## Étapes

### 1. Pare-feu (une fois, admin)

Double-clic **`1-PAREFEU-EXPO.cmd`** → Oui.

### 2. Partage de connexion PC

**Windows :**

1. `Paramètres` → `Réseau et Internet` → `Partage de connexion`
2. Activez **Partage de connexion** = **Activé**
3. Notez le nom du réseau Wi‑Fi (ex. `DESKTOP-ABC123`)

### 3. iPhone

1. `Réglages` → `Wi‑Fi`
2. Connectez-vous au réseau du PC (hotspot)
3. **Désactivez les données cellulaires** pour ce test

### 4. Démarrer Expo

Double-clic **`2B-EXPO-IOS-HOTSPOT.cmd`**

Attendez : `Metro waiting on exp://192.168.137.1:8082` (ou autre IP affichée).

**Ne fermez pas** la fenêtre.

### 5. Expo Go (iOS)

1. Ouvrez **Expo Go**
2. En bas : **Enter URL manually**
3. Copiez l’URL **exacte** du terminal, ex. :

```
exp://192.168.137.1:8082
```

4. **Connect**

Ou scannez le **QR** dans la fenêtre noire.

---

## Expo Go iOS — où taper l’URL

- Onglet **Home** (maison)
- Tout en bas : lien **Enter URL manually**
- Champ texte → collez `exp://...` → **Connect**

Pas besoin de ngrok.

---

## Si ça échoue encore

- Mettez à jour **Expo Go** sur l’App Store
- Redémarrez PC + iPhone
- Vérifiez que Metro affiche `Metro waiting on...`
