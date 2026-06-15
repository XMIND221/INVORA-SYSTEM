# INVORA Mobile — Commandes CMD exactes

## Méthode simple (double-clic)

Dans le dossier :

`C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM`

1. **Double-clic** `1-PAREFEU-EXPO.cmd` → accepter Admin → une seule fois
2. **Double-clic** `2-DEMARRER-EXPO.cmd` → laisser la fenêtre **ouverte**
3. iPhone : app **Expo Go** → **Scan QR code** → scanner le QR du terminal

---

## Méthode CMD manuelle

### Fenêtre 1 — Pare-feu (Admin, une fois)

Clic droit sur **Invite de commandes** → **Exécuter en tant qu’administrateur**, puis :

```cmd
cd /d "C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM"
npm run mobile:firewall
```

### Fenêtre 2 — Expo (normal)

**Nouvelle** invite de commandes (pas besoin admin) :

```cmd
cd /d "C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM"
npm run mobile:lan
```

Attendez d’voir le **QR code** et `Metro waiting on exp://192.168.x.x:8081`.

### iPhone

1. **Réglages → Wi‑Fi** : même réseau que le PC (pas 4G seule)
2. Désactiver **VPN** sur iPhone et PC
3. Ouvrir **Expo Go** (télécharger sur l’App Store si absent)
4. Appuyer sur **Scan QR code** dans Expo Go
5. Scanner le QR affiché dans la fenêtre 2

---

## Fichier .env (connexion Supabase dans l’app)

Éditez :

`C:\Users\Momo\OneDrive\Desktop\INVORA SYSTEM\apps\mobile\.env`

```env
EXPO_PUBLIC_SUPABASE_URL=https://njucvyxucacgiztaczkn.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=votre_cle_ici
EXPO_PUBLIC_APP_URL=http://localhost:8080
```

Copiez `VITE_SUPABASE_ANON_KEY` depuis le `.env` à la racine du projet Web.

---

## Si ça bloque encore

| Problème | Solution |
|----------|----------|
| Request timed out | Relancer `1-PAREFEU-EXPO.cmd` en admin |
| ngrok took too long | N’utilisez **pas** `--tunnel` ; utilisez `npm run mobile:lan` |
| Pas de QR | La fenêtre Expo doit rester ouverte sans erreur |
| Scan avec Appareil photo seul | Utilisez **Expo Go → Scan QR code** |
| Port occupé | `powershell -ExecutionPolicy Bypass -File scripts\expo-start-lan.ps1 -Port 8082` |

Vérifier l’IP du PC :

```cmd
ipconfig
```

Cherchez **Carte réseau sans fil** → **Adresse IPv4** (ex. `192.168.1.4`). Elle doit correspondre à l’URL du QR.
