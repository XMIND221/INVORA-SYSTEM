# Notification dispatch — Cron & providers

## Aujourd’hui — WhatsApp Cloud (envoi réel)

Plus de `hello_world`. INVORA envoie le modèle **`invora_invitation`** (prénom, titre, lien HTTPS) à tous les numéros, en parallèle.

### A. WhatsApp Manager — modèle `invora_invitation`

Ouvre : [Modèles de messages](https://business.facebook.com/latest/whatsapp_manager/message_templates/)

1. **Créer un modèle**
2. Catégorie : **Utilitaire** (pas Marketing)
3. Nom : `invora_invitation`
4. Langue : **Français**
5. En-tête : aucun · Pied de page : aucun · Boutons : aucun
6. Corps (copier tel quel) :

```
{{1}}, voici votre accès pour {{2}}.

{{3}}
```

7. Exemples des variables : `Aminata` / `Votre événement` / `https://my-invitation-pass-main.vercel.app/i/demo`
8. **Soumettre** → attendre **Approuvé**

Si tu es encore sur le **numéro de test** developers.facebook.com : ajoute ton vrai numéro WhatsApp Business, app Meta en **Live**. Sinon seuls les destinataires test reçoivent.

Token permanent (System User) dans `supabase/functions/.env.whatsapp` : `WHATSAPP_ACCESS_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID`.  
Puis : `npm run whatsapp:template` (soumet le même modèle via l’API si tu ne passes pas par l’écran).

Secrets INVORA : `WHATSAPP_TEMPLATE_INVITE=invora_invitation`, `WHATSAPP_TEMPLATE_LANG=fr`.

### B. Allumer l’app

```
EXPO_PUBLIC_WHATSAPP_CLOUD=1
```

```bash
npm run mobile:sync-env
```

Relancer l’app. **Distribuer les N** envoie chaque message en même temps.

---

## 1. Déployer la Edge Function

```bash
npm run supabase:functions:deploy
```

Ou uniquement :

```bash
supabase functions deploy notification-dispatch
```

## 2. Secrets Edge (Dashboard → Project Settings → Edge Functions → Secrets)

| Secret | Usage |
|--------|--------|
| `RESEND_API_KEY` | Envoi email (Resend) |
| `RESEND_FROM_EMAIL` | Ex. `INVORA <hello@yourdomain.com>` (test: `INVORA <onboarding@resend.dev>`) |
| `TERMII_API_KEY` | SMS + WhatsApp via Termii |
| `TERMII_BASE_URL` | Ex. `https://v3.api.termii.com` (voir dashboard Termii) |
| `TERMII_SENDER_ID` | Sender ID enregistré (3–11 car., ex. `INVORA`) |
| `TERMII_CHANNEL` | `dnd` (OTP/transactionnel) ou `generic` (promo) |
| `WHATSAPP_ACCESS_TOKEN` | Meta WhatsApp Cloud API (prioritaire si présent) |
| `WHATSAPP_PHONE_NUMBER_ID` | ID du numéro WhatsApp Business |
| `WHATSAPP_TEMPLATE_INVITE` | Modèle utility `invora_invitation` (défaut) |
| `WHATSAPP_TEMPLATE_REMINDER` | Modèle `invora_reminder` (défaut) |
| `WHATSAPP_TEMPLATE_TICKET` | Modèle `invora_ticket` (défaut) |
| `WHATSAPP_TEMPLATE_LANG` | Langue Meta, défaut `fr` |

Modèle Meta **utility** `invora_invitation` (3 variables) :

```
{{1}}, voici votre accès pour {{2}}.

{{3}}
```

`{{1}}` prénom · `{{2}}` titre événement · `{{3}}` lien HTTPS. Sans ce modèle, le premier envoi est refusé par Meta.
| `NOTIFICATION_CRON_SECRET` | (optionnel) Header `x-invora-cron-secret` pour cron externe |

Sans clés API → mode **invora_sim** (traçabilité en base, pas d’email/WhatsApp réel).

## 3. Cron automatique (Supabase — chaque minute)

### A. Secrets Vault (SQL Editor)

```sql
-- Dashboard → SQL → une seule fois
SELECT vault.create_secret(
  'https://njucvyxucacgiztaczkn.supabase.co',
  'project_url',
  'URL projet Supabase'
);

SELECT vault.create_secret(
  'VOTRE_SERVICE_ROLE_KEY',
  'service_role_key',
  'Clé service role pour notification-dispatch'
);
```

Puis :

```bash
npm run supabase:db:push
```

La migration `20250601000017` planifie le job `invora-notification-dispatch` si les secrets existent.

### B. Vérifier le cron

```sql
SELECT jobid, jobname, schedule, active FROM cron.job WHERE jobname = 'invora-notification-dispatch';
```

### C. Historique des appels

```sql
SELECT * FROM net._http_response ORDER BY created DESC LIMIT 10;
```

## 4. Invocation manuelle (dev)

```bash
npm run notifications:dispatch
```

Variables locales (`.env` ou shell) :

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## 5. Flux

```
notification_queue (email/whatsapp)
  → claim_notification_queue_batch (Edge)
  → Resend / WhatsApp / sim
  → finalize_notification_dispatch

notification_queue (in_app)
  → process_notification_in_app_batch (SQL, chaque run Edge)
```

## 6. Dépannage

- **403 Forbidden** : Bearer doit être la `service_role` key exacte.
- **missing_recipient_email / phone** : renseigner `guest_email` / `guest_phone` sur invitation ou billet.
- **Cron non planifié** : message NOTICE au `db push` → créer les secrets Vault puis re-pousser ou exécuter le bloc `cron.schedule` du fichier migration manuellement.
