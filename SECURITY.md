# INVORA V2 — Security

## Authentication

- Supabase Auth (email/password, extensible OAuth)
- JWT session côté client via `@supabase/supabase-js`
- `AuthProvider` synchronise session + profil

## Row Level Security (RLS)

Activé sur **toutes** les tables `public`. Principes :

1. **Ownership** : `organizer_id = auth.uid()` pour les événements
2. **Event roles** : fonction `has_event_role(event_id, roles[])`
3. **Self data** : wallet, notifications, drafts = `user_id = auth.uid()`
4. **Public read** : `visibility = 'public'` **et** `status IN ('published', 'live')` (draft public invisible)

## Storage policies

| Bucket | Politique |
|--------|-----------|
| `avatars` | Upload dossier = user id |
| `event-media` | Lecture publique ; écriture/suppression = 1er dossier = `auth.uid()` |
| `qr-assets` | Lecture authentifiée |

## Edge Functions

| Function | Rôle |
|----------|------|
| `validate-scan` | Valide JWT, enregistre scan, détecte doublons |
| `audit-log` | Écriture `audit_logs` centralisée |

Déployer avec Supabase CLI :

```bash
supabase functions deploy validate-scan
supabase functions deploy audit-log
```

## Frontend guards

- `ProtectedRoute` : authentification + rôles optionnels
- `usePermissions()` : capacités métier

## Audit

Table `audit_logs` : `action`, `entity_type`, `entity_id`, `metadata`, `actor_id`.

## Guest claim (parcours `/i/:slug`)

Migration `20250621000001_secure_guest_claim.sql` :

- `lookup_inviter_guest_for_claim` : retourne un `challengeId` (pas de `token` invitation).
- `complete_guest_invitation_claim(challenge_id)` : **authenticated uniquement** — téléphone JWT doit correspondre au challenge.
- Rate limit lookup : `check_claim_lookup_rate_limit` (10/device/h, 5/phone/event/h).
- Table `invitation_claim_challenges` : TTL 15 min, usage unique.

## Bonnes pratiques production

- Ne jamais exposer `service_role` côté client
- Rotation des clés Supabase
- Rate limiting sur Edge Functions
- Valider les payloads QR côté `scanner.engine` **et** serveur
- Prod : `npm run supabase:deploy:prod` (sans `validate-scan` / `payment-simulate-confirm`)
- Secrets Edge : `DISABLE_LEGACY_FUNCTIONS=true`, `PAYMENT_WEBHOOK_SECRET_*` — voir [docs/PAYMENT_PROVIDER_SETUP.md](docs/PAYMENT_PROVIDER_SETUP.md)

## Environment

Variables validées par Zod dans `src/lib/env.ts` au démarrage.

## Deep links (état actuel)

- Schéma app : `invora://` uniquement (retour PayTech, partage).
- Universal Links iOS / App Links Android : **non configurés** (pas d’associated domains / assetlinks). À brancher plus tard sur un domaine HTTPS réel — ne pas inventer le fichier Apple/Google tant que le domaine store n’est pas prêt.
- `?attempt=` sur le retour PayTech est un identifiant de navigation. L’autorisation est serveur (`reconcile_payment_attempt` : acheteur ou `service_role`).
- Push production : inbox + notifications locales uniquement tant que EAS/`projectId` et `@sentry/react-native` ne sont pas officiellement activés.
