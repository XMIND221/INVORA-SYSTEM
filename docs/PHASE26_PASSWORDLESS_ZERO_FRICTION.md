# PHASE 26 — Passwordless & Zero Friction Access

## Objectif

Réduire la friction d'entrée : **télécharger → utiliser immédiatement**. Le compte devient un accélérateur, jamais un obstacle.

---

## Backend (migration `20250601000023`)

### Tables

| Table | Rôle |
|-------|------|
| `otp_attempts` | Rate limit + audit OTP (send / verify / fail) |
| `device_sessions` | Fingerprint appareil, lien user optionnel |
| `guest_accesses` | Invitations/billets consultés sans compte |
| `auth_sessions` | Journal connexions (audit) |
| `event_scanner_codes` | Codes activation scanner organisateur |
| `scanner_temporary_sessions` | Sessions scanner sans compte (12 h) |

### RPCs clés

- `check_otp_rate_limit`, `log_otp_attempt`
- `upsert_device_session`
- `record_guest_access`, `get_guest_access_summary`, `link_guest_accesses_to_user`
- `log_auth_session`
- `activate_scanner_temp_session`, `get_scanner_temp_session_context`
- `validate_access_scan_anon` — validation scan sans JWT
- `expire_scanner_temp_sessions`

**Déploiement :** `npx supabase db push` depuis la racine du projet.

**Supabase Dashboard :** activer OTP email ; configurer SMS/WhatsApp si besoin ; URLs de redirection mobile pour OAuth futur.

---

## Mobile — Auth passwordless

### Routes

| Route | Rôle |
|-------|------|
| `/auth/enter` | Email ou téléphone → envoi OTP (flux principal) |
| `/auth/verify` | Saisie code → connexion / création auto |
| `/auth/password` | Mot de passe (option avancée) |
| `/auth/login`, `/auth/register` | Redirections vers `/auth/enter` |

### Services

- `passwordless-auth.service.ts` — OTP Supabase + rate limit RPC
- `auth-bootstrap.service.ts` — post-login : device, guest link, wallet reconcile
- `guest-access.service.ts` — tracking accès anonymes
- `scanner-temp-session.service.ts` — activation + scan terrain sans compte
- `device-session.service.ts` — `upsert_device_session`

### Smart auth

- Email connu → OTP connexion
- Email inconnu → OTP + `shouldCreateUser: true` (même UX)
- Mot de passe conservé sous `/auth/password`

---

## Guest access

### Invitation / Billet (`/public/access`, `/public/ticket`)

1. Lookup RPC existant
2. `record_guest_access` avec `device_id`
3. Après **3 accès** : `OptionalAccountPrompt` renforcé (« Sauvegardez vos accès »)

### Auto-linking à la connexion

`AuthContext` → `bootstrapAuthenticatedSession` :

1. `upsert_device_session`
2. `link_guest_accesses_to_user` → `claim_access` + `reconcile_user_wallet`
3. `log_auth_session`

---

## Scanner terrain sans compte

### `/public/scanner`

1. Code organisateur → `activate_scanner_temp_session`
2. Session stockée (SecureStore, 12 h)
3. **Scanner maintenant** → caméra + `validate_access_scan_anon`
4. Expiration / fin de session → suppression locale

`scanner_id` des scans temporaires = `created_by` du code ou `organizer_id` de l'événement.

---

## Sécurité

- Rate limit OTP : 5 envois / h, 10 échecs / h / appareil
- RLS deny-all sur tables Phase 26 — accès RPC uniquement (`SECURITY DEFINER`)
- Sessions scanner : expiration auto, une session active par appareil
- Audit : `otp_attempts`, `auth_sessions`, métadonnées scan `temp_session`

---

## Expérience cible

| Persona | Cible |
|---------|-------|
| Participant | < 10 s (code → carte) |
| Scanner | < 20 s (code → scan) |
| Partenaire / Organisateur | < 30–60 s (OTP) |

---

## Non livré (phase suivante)

- Apple / Google Sign In (nécessite `expo-auth-session` + config OAuth Supabase)
- OTP WhatsApp (provider SMS/WhatsApp Supabase)
- Cron `expire_scanner_temp_sessions` (edge function / pg_cron)

---

## Fichiers modifiés

**Backend :** `supabase/migrations/20250601000023_passwordless_zero_friction.sql`

**Mobile :** `app/auth/*`, `app/public/*`, `contexts/AuthContext.tsx`, `services/*`, `components/public/*`, `lib/device-id.ts`, `lib/public-entry.ts`
