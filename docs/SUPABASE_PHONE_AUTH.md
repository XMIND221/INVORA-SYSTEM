# Supabase Auth — SMS OTP (parcours claim invité)

## Symptôme

À l’étape **« Recevoir mon code »** du claim (`/i/:slug`), l’API Auth renvoie :

| Champ | Valeur typique |
|-------|----------------|
| **Message brut** | `Unsupported phone provider` |
| **Code API** | `phone_provider_disabled` (local) ou erreur Twilio côté cloud |
| **HTTP** | `400` sur `POST /auth/v1/otp` |

L’app affiche désormais un message en français via `mapOtpAuthError()` — la cause reste **côté configuration Supabase / fournisseur SMS**, pas dans le flux `lookup_inviter_guest_for_claim`.

## Cause

Le parcours claim utilise **Supabase Auth** (`signInWithOtp` + `verifyOtp`) pour prouver la possession du téléphone enregistré sur l’invitation.

Cette erreur signifie en général l’une des situations suivantes :

1. **Phone provider désactivé** dans le dashboard Supabase.
2. **Aucun fournisseur SMS configuré** (Twilio / Twilio Verify, MessageBird, Vonage…).
3. **Mauvaise config Twilio** (Verify Service SID confondu avec Messaging Service SID, token Verify manquant).
4. **Pays bloqué** dans Twilio Verify → Geo permissions (ex. Sénégal `+221` non coché).
5. **Opérateur non pris en charge** par Twilio Verify pour ce numéro (moins fréquent si le pays est autorisé).

> **Note :** Termii est utilisé par INVORA pour les **notifications événement** (`notification-dispatch`), pas pour l’OTP Auth Supabase. Les deux pipelines sont distincts.

## Configuration cloud (production / staging)

1. **Dashboard Supabase** → **Authentication** → **Providers** → **Phone**
   - Activer **Phone provider**
   - Choisir **Twilio Verify** (recommandé) ou **Twilio**
   - Renseigner Account SID, Auth Token, Verify Service SID (ou Messaging SID selon le mode)

2. **Twilio Console** → **Verify** → **Services** → votre service → **Settings** → **Geo permissions**
   - Cocher **Senegal (+221)** (et les autres pays cibles INVORA)
   - Sauvegarder

3. **Format E.164** obligatoire : `+221771234567` (sans espaces côté API ; l’app normalise avant l’appel).

4. **Test** : depuis le dashboard Supabase Auth ou l’app, envoyer un OTP vers un numéro réellement présent dans `invitations.guest_phone` pour l’événement.

## Configuration locale (`supabase start`)

Dans `supabase/config.toml` :

```toml
[auth.sms]
enable_signup = true

[auth.sms.twilio_verify]
enabled = true
account_sid = "env(SUPABASE_AUTH_SMS_TWILIO_ACCOUNT_SID)"
message_service_sid = "env(SUPABASE_AUTH_SMS_TWILIO_VERIFY_SERVICE_SID)"
auth_token = "env(SUPABASE_AUTH_SMS_TWILIO_VERIFY_AUTH_TOKEN)"
```

Variables dans `.env` (ne pas committer) :

```env
SUPABASE_AUTH_SMS_TWILIO_ACCOUNT_SID=AC...
SUPABASE_AUTH_SMS_TWILIO_VERIFY_SERVICE_SID=VA...
SUPABASE_AUTH_SMS_TWILIO_VERIFY_AUTH_TOKEN=...
```

Pour les tests sans SMS réel :

```toml
[auth.sms.test_otp]
+221771234567 = "123456"
```

Redémarrer : `supabase stop && supabase start`.

Ajouter aussi l’URL de vérification locale si besoin :

```toml
[auth]
additional_redirect_urls = ["http://127.0.0.1:54321/auth/v1/verify"]
```

## Diagnostic

1. **Logs Supabase** (Dashboard → Logs → Auth) : chercher `Unsupported phone provider` ou `phone_provider_disabled`.
2. **Twilio Verify logs** : erreur `60605` = pays bloqué dans Geo permissions.
3. **Console app** : après lookup réussi, l’échec survient uniquement sur `sendOtp` / `signInWithOtp`.

## Fichiers code concernés

| Fichier | Rôle |
|---------|------|
| `apps/mobile/services/passwordless-auth.service.ts` | `sendOtp` / `verifyOtp` |
| `apps/mobile/lib/auth-otp-errors.ts` | Messages FR |
| `src/lib/auth-otp-errors.ts` | Idem (web) |
| `apps/mobile/components/public/GuestClaimFlow.tsx` | UI claim mobile |

## P1 — OTP custom (hors scope actuel)

Si Twilio Verify ne couvre pas un opérateur cible, alternative : Edge Function `send-claim-otp` + Termii + table OTP dédiée, puis liaison manuelle session Auth. Non implémenté en P0.
