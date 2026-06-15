# PHASE 29 — Smart Wallet Premium

## Objectif

Transformer le Wallet INVORA en **centre personnel de toutes les expériences** — premium, vivant, intelligent.

Références : Apple Wallet · American Express · Ticketmaster · INVORA.

---

## Backend (migration `20250601000026`)

### Tables

| Table | Rôle |
|-------|------|
| `wallet_events` | Agrégat user + événement (activité, prochain pass) |
| `wallet_activity_logs` | Timeline : reçu, ouvert, partagé, téléchargé, utilisé… |
| `wallet_download_logs` | PDF, image, Apple/Google Wallet |
| `wallet_share_logs` | Partages par canal |

Tables existantes réutilisées : `wallet_passes`, `access_audit_log`.

### RPCs

- `log_wallet_activity` — audit toute action
- `log_wallet_download` / `log_wallet_share`
- `get_wallet_activity_timeline` — timeline personnelle
- `get_wallet_smart_summary` — analytics + timeline

**Déploiement :** `npx supabase db push`

---

## Mobile — Smart Wallet Home

### Accueil `/wallet`

- **SmartWalletHero** — carte résumé premium (actifs, billets, invitations, VIP)
- **Pass prioritaire** — mise en avant intelligente (aujourd'hui / à venir)
- Sections intelligentes : priorité, aujourd'hui, à venir, archive
- Filtres : Tous, À venir, Aujourd'hui, VIP, Billets, Invitations, Staff, Partenaire, Expirés
- Recherche instantanée (nom, ville, référence, organisateur)
- Timeline dernière activité

### Cartes premium (`SmartWalletCard`)

Types visuels uniques :

| Type | Identité |
|------|----------|
| INVITATION | Bleu — mail |
| BILLET | Violet — ticket |
| VIP | Or — diamant |
| STAFF | Vert — shield |
| MEDIA | Rose — camera |
| PARTENAIRE | Cyan — people |

Chaque carte : gradient, badge, icône, countdown, statut animé, QR.

### Smart Status

À venir · Aujourd'hui · Dans 1 heure · Ouvert · Utilisé · Expiré · Annulé

Couleur + icône + pulse léger pour urgences.

### Event Countdown

J-30 · J-7 · J-1 · Aujourd'hui · Dans Xh · Entrée ouverte

### Détail pass (`WalletPassDetailExperience`)

- Carte immersive plein écran
- Instructions + contact organisateur
- Actions rapides (partager, PDF, calendrier, Apple/Google Wallet stubs)
- Timeline personnelle serveur
- Historique pass local
- Log `opened` à l'ouverture

### Priorisation intelligente (`sortWalletSmart`)

1. Événements aujourd'hui / dans l'heure
2. À venir (date la plus proche)
3. Actifs
4. Utilisés / expirés

### Hors ligne

Inchangé — cache `wallet-cache.service` + QR disponibles offline après premier chargement.

---

## Fichiers clés

**Backend :** `supabase/migrations/20250601000026_smart_wallet_premium.sql`

**Mobile :**
- `lib/wallet-premium.ts`
- `services/wallet-activity.service.ts`
- `components/wallet/SmartWalletHero.tsx`
- `components/wallet/SmartWalletCard.tsx`
- `components/wallet/WalletStatusBadge.tsx`
- `components/wallet/EventCountdown.tsx`
- `components/wallet/WalletPassDetailExperience.tsx`
- `components/wallet/SmartWalletTimeline.tsx`
- `app/(tabs)/wallet/index.tsx`
- `app/(tabs)/wallet/[id].tsx`

---

## Non livré (phase suivante)

- PDF premium généré serveur
- Apple Wallet / Google Wallet natifs (.pkpass)
- Parallax cover avancé
- Plan de salle / carte interactive
