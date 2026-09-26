# INVORA — avant le store

Texte simple. PayTech reste en **test**.

## Déjà réel dans l’app

- Lien d’invitation HTTPS : site claim public (`EXPO_PUBLIC_PUBLIC_CLAIM_URL` → `/i/{slug}`), ex. Vercel. Fallback technique `claim-open` si aucun site n’est configuré. Deux portes : récupérer la carte dans le navigateur, ou « J’ai INVORA ». Première récupération liée à l’appareil.
- Politique de confidentialité et Accord utilisateur : dans l’app (`/legal/privacy`, `/legal/terms`) et en HTTPS  
  `https://njucvyxucacgiztaczkn.supabase.co/functions/v1/legal?doc=privacy`  
  `https://njucvyxucacgiztaczkn.supabase.co/functions/v1/legal?doc=terms`
- Supprimer mon compte : Profil → Sécurité (après `db push` + deploy `account-delete`).
- Explorer vide = aucun lieu publié. Pas de faux établissements.
- PayTech : bandeau « mode test » sur crédits **et** billets payants.

## À faire par toi (on n’invente rien)

1. `supabase db push` (dont la migration claim liée à l’appareil) + deploy des fonctions `claim-open`, `legal`, `account-delete`.
2. `eas init` dans `apps/mobile` — coller le **vrai** UUID EAS (pas un nom inventé).
3. DSN Sentry réel dans `EXPO_PUBLIC_SENTRY_DSN` si tu veux voir les plantages.
4. Compte PayTech **live** — plus tard seulement. Aujourd’hui : `EXPO_PUBLIC_PAYTECH_ENV=test`.
5. Universal Links / App Links — quand tu auras un domaine à toi (pas `invora.app` inventé).
6. Fiche store : captures, texte, URL confidentialité (lien `legal` ci-dessus).

## Toujours hors produit

- Espace partenaire (caché).
- Apple Wallet / Google Wallet.
- Confirmation e-mail (entrée directe après inscription, comme choisi).
- Login WhatsApp Business (OTP). L’**envoi** d’invitations via Cloud API est allumé côté app — coller les secrets Meta pour que ça parte.
