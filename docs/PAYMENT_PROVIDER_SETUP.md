# Configuration fournisseur de paiement (PSP)

## Vue d'ensemble

INVORA utilise un **adaptateur générique** côté Edge Functions :

- `payment-create-session` — crée l'URL de paiement PSP
- `payment-webhook-processor` — vérifie la signature HMAC et confirme via `process_payment_webhook`

Providers enregistrés dans `payment_providers` (migration `20250601000010`).

## Activer un provider

```sql
UPDATE public.payment_providers
SET is_active = true,
    config = jsonb_build_object(
      'adapter', 'wave',
      'waveCheckoutUrl', 'https://pay.wave.com/checkout'
    )
WHERE id = 'wave';
```

Adaptateurs disponibles : `wave`, `orange_money`, `generic-hmac` (défaut).

## Secrets Supabase (Edge Functions)

```env
PAYMENT_WEBHOOK_SECRET_wave=votre_secret_hmac
PAYMENT_API_KEY_wave=votre_cle_api
PAYMENT_CHECKOUT_BASE_URL=https://votre-psp.example/checkout
```

Générique :

```env
PAYMENT_WEBHOOK_SECRET=secret_partagé
PAYMENT_API_KEY=cle_api
```

Déployer : `npm run supabase:secrets:push`

## URL webhook

```
https://<project-ref>.supabase.co/functions/v1/payment-webhook-processor?providerId=wave
```

Header attendu (generic-hmac) : `x-webhook-signature: <hmac-sha256-hex du body brut>`

## Flux client web

1. `initiate_vendre_checkout` → `paymentAttemptId`
2. `payment-create-session` → `checkoutUrl`
3. Redirection navigateur vers PSP
4. Webhook signé → tickets / wallet créés
5. Page `/paiement/statut/:attemptId` poll `reconcile_payment_attempt`

## Dev local

- `VITE_PAYMENTS_MOCK=true` + `VITE_APP_ENV=development` — mock checkout
- `payment-simulate-confirm` — uniquement si `DISABLE_LEGACY_FUNCTIONS` absent
- `PAYMENT_WEBHOOK_SKIP_VERIFY=true` — tests webhook locaux (jamais en prod)

## Production

- `VITE_PAYMENTS_MOCK=false` (obligatoire)
- `npm run supabase:deploy:prod` — sans `validate-scan` ni `payment-simulate-confirm`
- `DISABLE_LEGACY_FUNCTIONS=true` sur le projet Supabase
