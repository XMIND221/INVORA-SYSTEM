# PayTech — achat crédits INVORA V1

## Variables d'environnement

Configurer dans **`.env.local`** (racine web) et **`supabase/functions/.env`** (edge functions) :

| Variable | Description |
|----------|-------------|
| `PAYTECH_API_KEY` | Clé API PayTech |
| `PAYTECH_API_SECRET` | Clé secrète PayTech |
| `PAYTECH_ENV` | `test` ou `prod` |
| `PAYTECH_WEBHOOK_URL` | URL IPN (voir ci-dessous) |
| `PAYTECH_SUCCESS_URL` | Redirection après paiement réussi |
| `PAYTECH_CANCEL_URL` | Redirection après annulation |

Aucune clé ne doit être hardcodée dans le code source.

## Webhook

Chemin produit documenté : **`/api/payments/paytech/webhook`**

| Environnement | URL effective |
|---------------|---------------|
| Supabase (prod) | `https://<project-ref>.supabase.co/functions/v1/payments-paytech-webhook` |
| Vite dev | `http://localhost:8080/api/payments/paytech/webhook` (proxy → edge function locale) |

Déployer les secrets cloud :

```bash
supabase secrets set --env-file supabase/functions/.env
```

Fonctions à déployer :

```bash
supabase functions deploy credit-purchase-initiate
supabase functions deploy payments-paytech-webhook
```

## Flux

1. Client authentifié → `create_credit_purchase` (RPC) + `credit-purchase-initiate` (PayTech redirect)
2. Utilisateur paie sur PayTech
3. PayTech POST IPN → `payments-paytech-webhook`
4. Vérification HMAC (`hmac_compute`) ou SHA256 des clés
5. `process_paytech_credit_webhook` (idempotent) → crédits wallet + historique

## Offres

Table `credit_packs` : 15, 30, 100, 150, 300, 500 crédits.

Le prix PayTech n'est plus le montant stocké historiquement. `list_credit_packs` et `create_credit_purchase` utilisent `inviter_total(credits)` :

| Crédits | Prix unitaire | Total |
|--------:|-------------:|------:|
| 15 | 950 | 14 250 |
| 30 | 900 | 27 000 |
| 100 | 750 | 75 000 |
| 150 | 750 | 112 500 |
| 300 | 650 | 195 000 |
| 500 | 550 | 275 000 |

1 crédit = 1 accès. Le palier de la quantité s'applique à tous les crédits de la commande.

## UI

- Mobile : Compte → Crédits INVORA
- Web : `/credits`

## Mode test PayTech

Avec `PAYTECH_ENV=test` (défaut pendant l'intégration) :

- PayTech **ne débite pas** le prix affiché du pack : montant aléatoire **100–150 FCFA** (comportement documenté PayTech).
- Le webhook accepte cet écart lorsque `PAYTECH_ENV=test` côté edge function (`p_allow_test_amount`).
- Les **crédits du pack** sont crédités normalement après `sale_complete`.
- Un bandeau d'avertissement s'affiche sur mobile et web (`VITE_PAYTECH_ENV` / `EXPO_PUBLIC_PAYTECH_ENV`).

**Production** : passer `PAYTECH_ENV=prod` dans `supabase/functions/.env`, pousser les secrets, redéployer les fonctions PayTech, et mettre `VITE_PAYTECH_ENV=prod` + `npm run mobile:sync-env`.

### Paiement test bloqué (amount_mismatch)

Si un paiement test a échoué avant cette correction, un admin peut réconcilier manuellement :

```sql
SELECT public.admin_reconcile_paytech_test_payment('REF_COMMAND_ICI');
```

(Remplacez `REF_COMMAND_ICI` par la référence affichée dans l'historique d'achat.)

## Déploiement complet PayTech

```bash
npm run supabase:paytech:deploy
```

Applique les migrations cloud, pousse les secrets edge, et déploie :

- `credit-purchase-initiate`
- `payments-paytech-webhook`
- `credit-payment-return`

## Sécurité

- Crédits ajoutés **uniquement** après webhook `sale_complete` validé
- Anti-replay : `payment_webhooks (provider_id, provider_event_id)` unique
- Anti double-crédit : statut `completed` ignoré si déjà traité
