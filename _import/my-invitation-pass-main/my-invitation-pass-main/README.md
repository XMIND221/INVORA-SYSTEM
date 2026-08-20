# My Invitation Pass

Crée une mini-app web INVORA : page publique de récupération d’invitation.

But

Une seule page mobile, en français. Un invité ouvre un lien WhatsApp HTTPS, récupère sa carte (QR) SANS installer l’app, ou ouvre l’app si elle est déjà là.

Hébergement

Vite + React. Prêt pour Vercel. Pas de backend maison. Appels directs vers Supabase (clé anon publique uniquement, JAMAIS service_role).

URL

- Route principale : /i/:slug

- Aussi : ?ref=slug (même événement)

- Un même lien pour TOUS les invités d’un événement. Interdit : URL unique par invité.

Backend existant (ne pas inventer d’API)

Supabase URL : https://njucvyxucacgiztaczkn.supabase.co

RPCs POST /rest/v1/rpc/...

- get_public_claim_preview { p_key }

- verify_event_claim_secret { p_event_key, p_secret_code }

- claim_inviter_guest_access { p_event_key, p_secret_code, p_whatsapp, p_device_id }

- get_digital_pass_by_reference { p_reference, p_device_id }

Headers : apikey + Authorization Bearer = VITE_SUPABASE_ANON_KEY

Parcours

1. Accueil : titre événement (preview), lieu, date.

   Bouton « Récupérer ma carte ici »

   Lien « J’ai INVORA » → invora://i/{slug}

   Si slug commence par pack. → invora://party-seat/{token}

2. Formulaire : code secret + numéro WhatsApp (+221…)

3. Succès : QR (qrPayload), prénom, type d’accès, bouton enregistrer l’image, lien ouvrir l’app.

Lier la carte à un device_id (localStorage + cookie), le renvoyer à claim et get_digital_pass.

Erreurs (texte FR)

- already_claimed_other_device : déjà récupérée sur un autre téléphone

- phone_not_found / invalid_phone : numéro inconnu pour cet événement

- invalid_secret : code secret incorrect

- rate_limited : trop de tentatives

- insufficient_credits : contacter l’organisateur

Design

Fond #0B0E13, carte #161B24, texte #F2EFEA, accent #E4703A, secondaire #A6AEBB.

Mobile-first, une colonne, boutons pill. Logo texte « INVORA ». Pas de faux lieux, pas de simulation.

Interdit

- ne pas inventer invora.app ni Universal Links

- ne pas créer d’auth email

- ne pas inventer de nouvelles tables / RPC

- vercel.json SPA rewrite : /i/* → index.html

.env.example

VITE_SUPABASE_URL=https://njucvyxucacgiztaczkn.supabase.co

VITE_SUPABASE_ANON_KEY=

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3c917249-e0e5-48b1-be95-93232aa24724).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
