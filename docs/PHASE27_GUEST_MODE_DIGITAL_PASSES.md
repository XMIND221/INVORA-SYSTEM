# PHASE 27 — Guest Mode & Digital Passes

## Objectif

Permettre à un participant de recevoir une invitation ou un billet, ouvrir sa carte, présenter son QR et entrer à l'événement **sans compte obligatoire**.

Le compte reste un **avantage** (sauvegarde multi-appareils), pas une obligation.

---

## Backend (migration `20250601000024`)

### Tables

| Table | Rôle |
|-------|------|
| `digital_passes` | Moteur unifié — pass matérialisé depuis invitation/billet |
| `guest_access_sessions` | Session appareil guest |
| `pass_view_logs` | Analytics ouvertures |
| `pass_download_logs` | Partages / téléchargements / Wallet |

### Types pass

`INVITATION` · `BILLET` · `VIP` · `PARTENAIRE` · `STAFF` · `MEDIA`

Mapping automatique depuis `access_type_code` ou nom du type billet.

### Champs pass

- `pass_id`, `event_id`, `reference`, `pass_type`, `signature`, `status`, `qr_payload`, `public_token`

**Signature** : SHA-256 déterministe (`pass_id:reference:event_id:public_token`) — vérifiable côté scanner via résolution pass.

### RPC principale

`get_digital_pass_by_reference(p_reference, p_device_id)` :

1. Normalise code / lien / QR
2. Résout invitation ou billet
3. Upsert `digital_passes`
4. Log vue + `record_guest_access` (Phase 26)
5. Retourne payload complet (événement, organisateur, QR, guest summary)

### Scanner

`resolve_scan_pass` étendu pour interroger `digital_passes` en premier — reconnaissance automatique INVITATION / BILLET / VIP / etc. via `access_type_label`.

**Déploiement :** `npx supabase db push`

---

## Mobile

### Routes publiques

| Route | Rôle |
|-------|------|
| `/public/pass` | Accès unifié par code (deep link `?code=INV-84X29K`) |
| `/public/access` | Invitation → Digital Pass |
| `/public/ticket` | Billet → Digital Pass |
| Accueil `/public` | `PublicQuickLookup` — code / QR immédiat |

### Services

- `digital-pass.service.ts` — `fetchDigitalPass`, `logPassDownload`
- `guest-pass-cache.service.ts` — cache local AsyncStorage (mode hors ligne)

### Composants

- `DigitalPassCard` — carte premium (gradient, cover, QR, signature)
- `GuestPassExperience` — actions : Afficher carte, Partager, Apple/Google Wallet (stub), compte optionnel

### Flux participant

```
Code / lien / QR
    ↓
get_digital_pass_by_reference
    ↓
Carte premium + QR
    ↓
Entrée scanner (sans compte)
    ↓
Compte optionnel (≥ 3 accès → prompt renforcé)
```

### Hors ligne

Après premier chargement, le pass est en cache local (`invora_guest_passes_v1`). En cas d'erreur réseau, `fetchDigitalPass` retombe sur le cache.

### Récupération compte

Inchangé Phase 26 : connexion OTP → `link_guest_accesses_to_user` → tous les pass rattachés au wallet.

---

## Analytics

| Métrique | Source |
|----------|--------|
| Pass ouverts | `pass_view_logs` |
| Pass téléchargés / partagés | `pass_download_logs` |
| Pass utilisés (scan) | `scans` existant |
| Taux création compte | `guest_accesses` + `auth_sessions` |

---

## Non livré (phase suivante)

- Apple Wallet / Google Wallet natifs (`.pkpass`, Google Wallet API)
- PDF premium généré serveur
- HMAC rotatif avec clé vault
- Anti-capture / watermark dynamique

---

## Fichiers clés

**Backend :** `supabase/migrations/20250601000024_guest_mode_digital_passes.sql`

**Mobile :** `types/digital-pass.ts`, `services/digital-pass.service.ts`, `services/guest-pass-cache.service.ts`, `components/public/DigitalPassCard.tsx`, `components/public/GuestPassExperience.tsx`, `app/public/pass.tsx`, `app/public/access.tsx`, `app/public/ticket.tsx`
