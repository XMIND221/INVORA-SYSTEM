# PHASE 28 — Scanner Access Sharing & Event Staff Engine

## Objectif

Permettre à un organisateur de mettre son équipe en contrôle d'accès en **moins de 60 secondes**, sans créer de comptes ni formation technique.

Le scanner est une **permission temporaire** (`scanner.use`), pas une identité.

---

## Backend (migration `20250601000025`)

### Tables

| Table | Rôle |
|-------|------|
| `event_staff` | Équipe événement (accueil, scanner, sécurité, VIP…) |
| `staff_permissions` | Permissions granulaires (`scanner.use`, etc.) |
| `scanner_zone_access` | Niveaux → portes autorisées |
| `scanner_share_logs` | Audit création / activation / révocation codes |

### Extensions

- `event_scanner_codes` : `scan_level`, `signature`, `share_link`, `revoked_at`, `allowed_gates`
- `scanner_temporary_sessions` : `scan_level`, `allowed_gates`, `device_label`, `app_version`, `last_scan_at`
- Vue `scanner_devices` → alias `scan_devices`

### Niveaux scanner

| Niveau | Portes |
|--------|--------|
| `standard` | main |
| `vip` | main, vip |
| `staff` | main, staff |
| `backstage` | main, backstage |
| `all_zones` | toutes |

### RPCs

| RPC | Rôle |
|-----|------|
| `create_event_scanner_share` | Génère `INV-SCAN-XXXXXX` + signature + lien |
| `list_event_scanner_shares` | Codes actifs / historique |
| `revoke_event_scanner_share` | Révoque code + sessions liées |
| `list_event_scanner_devices` | Appareils connectés |
| `revoke_scanner_device_session` | Déconnecte un appareil |
| `get_event_scanner_staff_dashboard` | Temps réel organisateur |
| `upsert_event_staff` / `list_event_staff` | Équipe événement |

### Sécurité codes

- Format `INV-SCAN-` + 6 caractères hex
- Signature SHA-256 (`code:event_id:expires_at`)
- Expiration configurable, max sessions, révocation
- Journal `scanner_share_logs`

**Déploiement :** `npx supabase db push`

---

## Mobile

### Organisateur — Hub événement

Route : `/(tabs)/evenements/[id]/scanner-share`

- **Partager accès scanner** depuis le module Scanner du hub
- Choix du niveau (Standard / VIP / Staff / Backstage / Toutes zones)
- Code + QR + lien partageable
- Dashboard temps réel (scanners actifs, entrées, refusés)
- Liste appareils + révocation

### Staff — Parcours sans compte

`/public/scanner` ou deep link `invora://public/scanner?code=INV-SCAN-XXXXXX`

1. Entrer code ou scanner QR
2. Validation backend → session temporaire
3. **StaffScannerMission** : Scanner · Stats · Déconnexion
4. Mode hors ligne inchangé (file locale Phase 6)

### Organisateur = scanner

Permission `scanner.use` déjà accordée au rôle `organisateur` (Phase 23). Accès direct à `/(tabs)/scanner`.

---

## UX principles

- Pas de « Rôle Scanner », « Profil Scanner », « Créer Compte Scanner »
- Le scanner est une **mission**, pas une identité
- Staff voit : Scanner, stats perso, déconnexion — rien d'autre

---

## Fichiers clés

**Backend :** `supabase/migrations/20250601000025_scanner_staff_sharing_engine.sql`

**Mobile :**
- `services/event-scanner-share.service.ts`
- `services/scanner-temp-session.service.ts` (enrichi)
- `components/scanner/ScannerSharePanel.tsx`
- `components/scanner/ScannerDevicesPanel.tsx`
- `components/scanner/StaffScannerMission.tsx`
- `app/(tabs)/evenements/[id]/scanner-share.tsx`
- `app/public/scanner.tsx`
