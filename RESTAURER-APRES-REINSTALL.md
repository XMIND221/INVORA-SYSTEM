# Restaurer INVORA après réinstall PC

Copie en ligne (privée GitHub, compte XMIND221) :

`https://github.com/XMIND221/INVORA-SYSTEM`

## Avant d’effacer ce PC

1. Vérifier que tout le code est bien en ligne (commit + push faits).
2. Copier **hors de ce disque** (clé USB, téléphone, cloud) :
   - `.env` à la racine
   - `apps/mobile/.env`
   - tout ZIP Mother Cards / chrome officiel (pas encore dans le dépôt)
3. Noter tes connexions : GitHub, Supabase, Cursor, Expo, Vercel.

Les fichiers `.env` ne sont **jamais** dans Git. Sans eux, l’app ne se reconnecte pas.

## Après réinstall

```bat
git clone https://github.com/XMIND221/INVORA-SYSTEM.git "C:\Dev\Projects\INVORA SYSTEM"
cd /d "C:\Dev\Projects\INVORA SYSTEM"
```

Remettre les deux `.env` copiés, puis :

```bat
0-INSTALLER-EXPO.cmd
2-DEMARRER-EXPO.cmd
```

Expo LAN = port **8082**. Ne pas ouvrir `C:\Windows\System32\INVORA-SYSTEM` ni `C:\Users\...\invora-mobile`.
