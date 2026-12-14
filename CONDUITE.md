# Fiche de conduite INVORA

Ce fichier est la reprise du projet. Le lire en premier si le chat est perdu ou si le travail continue sur un autre ordinateur. Il ne contient aucun mot de passe, aucune clé et aucun jeton. Ces secrets restent hors de Git.

Dernière mise à jour : 8 décembre 2026.

## Reprendre sur un autre ordinateur

1. Se connecter à GitHub avec le compte qui possède `XMIND221/INVORA-SYSTEM`.
2. Cloner `https://github.com/XMIND221/INVORA-SYSTEM` et ouvrir le dossier dans Cursor.
3. Lire ce fichier, puis installer Node.js.
4. À la racine : `npm install`. Dans `apps/mobile` : `npm install`.
5. Recréer les trois fichiers locaux qui ne sont pas dans Git. Les noms des variables sont dans `.env.example`, `apps/mobile/.env.example` et `supabase/functions/.env.example`. Les valeurs se récupèrent dans les tableaux de bord, pas dans ce fichier :
   - `.env` à la racine : URL et clé anon dans Supabase → Project Settings → API. Le jeton d’outil `SUPABASE_ACCESS_TOKEN` qui était sur l’ancien ordinateur est invalide. Ne pas le recopier. Se connecter au tableau de bord.
   - `apps/mobile/.env` : le régénérer avec `npm run mobile:sync-env` après le `.env` racine.
   - `supabase/functions/.env` : clé Resend dans le tableau de bord Resend, et les secrets PayTech déjà enregistrés dans Supabase → Edge Functions → Secrets. L’adresse d’envoi est `INVORA <invitations@invoravenue.com>`.
6. Ne pas lancer `supabase db push` tant que la section Migrations n’a pas été lue.

Comptes déjà utilisés, sans leurs mots de passe :

- GitHub : dépôt `XMIND221/INVORA-SYSTEM`, branche `master`.
- Supabase : projet `njucvyxucacgiztaczkn`, nom INVORA. URL `https://njucvyxucacgiztaczkn.supabase.co`.
- Vercel : compte `mamadoundiaye88@gmail.com`, équipe `mamadoundiaye88-gmailcoms-projects`, organisation `team_lpAlWVvE9npebE1uQljG2yKX`.
- Resend et certaines connexions Google : `appinvora8@gmail.com`.
- OVH : nichandle `kz50821-ovh`. Boîte `bonjour@invoravenue.com`. Le mot de passe de la boîte n’est pas ici. S’il est encore le mot de passe provisoire, le changer dans Zimbra.
- Ne pas payer les commandes OVH en double `265476553` et `265474243`.

## Où est chaque morceau

- Application téléphone : `apps/mobile`, Expo. Pendant le développement elle tourne avec `npx expo start --lan --port 8082`. Ne pas lancer un second Metro si le port est déjà pris. Ce n’est pas un envoi App Store.
- Site public : `https://invoravenue.com` et `https://www.invoravenue.com`. Ancien hôte encore autorisé : `https://invora-claim.vercel.app`.
- Projet Vercel du site : `invora-claim`, identifiant `prj_oERGaVLutvYZqOnzPFu8P3CqxQMu`.
- Le fichier local `.vercel/project.json` est lié au mauvais projet, `invora-admin` (`prj_UpNxjb8KyWe5l4PDu2IQ9PmPMQYc`). Ne jamais lancer `vercel --prod` avec ce lien. Pour publier le site, une seule commande, puis effacer les deux variables :

```powershell
$env:VERCEL_ORG_ID = "team_lpAlWVvE9npebE1uQljG2yKX"
$env:VERCEL_PROJECT_ID = "prj_oERGaVLutvYZqOnzPFu8P3CqxQMu"
npx vercel --prod --yes
Remove-Item Env:VERCEL_ORG_ID
Remove-Item Env:VERCEL_PROJECT_ID
```

Le build Vercel est `vite build`, défini dans `vercel.json`. Ne pas utiliser `npm run build` pour ce déploiement : il lance aussi le contrôle TypeScript.

## Domaine et courrier

Ne pas modifier les enregistrements DNS qui marchent déjà.

- Serveurs de noms : `dns200.anycast.me` et `ns200.anycast.me`.
- `invoravenue.com` et `www` pointent en A vers `76.76.21.21`.
- Le courrier reste chez OVH. MX : `mx0.mail.ovh.net`, `mx1.mail.ovh.net`, `mx2.mail.ovh.net`, `mx3.mail.ovh.net`.
- SPF : `v=spf1 include:mx.ovh.com -all`.
- Ne pas ajouter les MX de réception Resend. Resend sert seulement à envoyer.
- Domaine Resend vérifié, identifiant `297147a8-342a-4d14-b0bf-e6d4f7594967`, région Irlande.
- Secrets de production déjà posés : `RESEND_API_KEY` et `RESEND_FROM_EMAIL`.
- Une seule boîte : `bonjour@invoravenue.com`. Ne pas créer `invitations@` en redirection sans demande. `invitations@` est l’adresse d’envoi Resend, pas une boîte à lire.
- Ne jamais utiliser `invora.app`. C’est un autre produit, réservé à l’ancienne facturation.

## Déjà en ligne le 2 décembre 2026

Grille des crédits. Toute la quantité est au prix unitaire de sa ligne. La facture monte quand on ajoute un crédit.

| Crédits | Prix d’un crédit | Exemple vérifié |
| --- | ---: | --- |
| 1 à 15 | 950 | |
| 16 à 30 | 900 | 30 crédits = 27 000 |
| 31 à 99 | 875 | 31 = 27 125, 99 = 86 625 |
| 100 à 150 | 870 | 100 = 87 000 |
| 151 à 300 | 865 | |
| 301 à 500 | 863 | |
| 501 et plus | 862 | 501 = 431 862 |

La version de prix `inviter-v2` porte les paliers `1:950,16:900,31:875,100:870,151:865,301:863,501:862`.

Les six points demandés sont en ligne :

- Pages légales : `https://invoravenue.com/legal`, `/legal/privacy`, `/legal/terms`. Fichier `src/pages/lovable/PublicLegalPage.tsx`. Le texte vient de `supabase/functions/_shared/legal-docs.ts`, daté du 7 octobre 2026.
- Une invitation inconnue s’arrête sur « Lien expiré ou introuvable », sans code secret. L’aide est le lien `mailto:bonjour@invoravenue.com`. Fichiers `src/pages/lovable/InviteClaimBySlugPage.tsx` et `src/components/lovable/ui-states/NotFoundState.tsx`.
- La demande d’annulation existe. Celui qui a payé peut la demander plus de 48 heures avant le début, si le billet est payé et pas encore scanné. L’organisateur accepte ou refuse. Accepter ferme l’entrée. L’argent n’est pas renvoyé à PayTech.
- La même commande ouverte est réutilisée 30 minutes pour le même numéro et le même panier. Une seconde page PayTech n’est pas ouverte.
- Le QR de la porte doit être daté de moins de 15 minutes environ. Une photo plus vieille, ou l’ancien QR fixe, est refusée. Un second scan reste refusé.
- L’application du téléphone a été rechargée sur le Metro du port 8082. Tant qu’elle n’est pas relancée sur ce code, elle montrerait encore l’ancien QR, que la porte refuse maintenant.

Fonctions publiées depuis le tableau de bord, parce que l’outil en ligne de commande a un jeton invalide :

- `ticket-purchase-initiate`, version 12.
- `ticket-purchase-initiate-web`, créée le 2 décembre 2026.
- Les deux contiennent `claim_ticket_paytech_session`. Le fichier partagé publié avec elles est `../_shared/credit-payments/paytech-provider.ts`. `types.ts` est un import de types seulement. La fonction mobile déjà en ligne a le même couple de fichiers.

## Migrations

Tous les fichiers sont dans `supabase/migrations`. Les trois derniers n’étaient pas encore dans Git au moment de cette fiche. Ils sont maintenant dans le dépôt.

Déjà exécutés dans la base de production, vérifiés par la présence des fonctions :

- `20261107000001_seating_assign_and_resume.sql` est dans la base et dans l’historique `supabase_migrations.schema_migrations`.
- `20261202000001_inviter_bill_always_rises.sql` est dans la base. Il n’a pas de ligne d’historique. Ne pas en inventer une.
- `20261202020001_checkout_reuse_cancel_live_qr.sql` est dans la base. Il n’a pas de ligne d’historique. Ne pas en inventer une.

Ces deux fichiers de décembre sont réapplicables : ils remplacent des fonctions existantes. Un futur `db push` peut donc les rejouer sans les inscrire à la main. Ne pas relancer l’ensemble des anciennes migrations.

Ne pas modifier ces anciens fichiers : `20260827000001_pricing_coherence.sql`, `20261006000002_referral_parrainage.sql`, `20250601000009_business_finance_engine.sql`, `20261014180001_vendre_venue_keeps_ticket.sql`. Ne pas modifier la fonction `credit-purchase-initiate`.

L’outil `npx supabase` échoue avec `Invalid access token`. Le chemin qui marche est l’éditeur SQL du tableau de bord. Ne pas extraire un jeton du navigateur.

## Règle de remboursement proposée, pas encore écrite dans les textes

Elle n’est pas dans les conditions de vente. Le point 2 reste en attente d’un avocat.

- Seule INVORA renvoie l’argent PayTech.
- Des crédits non utilisés sont remboursables sous 7 jours. Un crédit déjà utilisé pour une invitation ne l’est pas.
- Événement annulé par l’organisateur : les visiteurs sont remboursés du billet plus les 10 % sous 7 jours, et le scan est refusé.
- Le visiteur annule : demande au moins 48 heures avant le début. L’organisateur a 24 heures. S’il accepte, le prix du billet revient et les 10 % restent à INVORA.
- Après le début, ou après un scan : pas de remboursement.
- Le plan de salle à 10 000 FCFA est remboursé sous 7 jours seulement si aucun billet n’a été vendu.
- La demande d’annulation, elle, est déjà en ligne. Elle ferme la place. Elle ne déclenche pas le remboursement PayTech. L’écran doit le dire.

## Ce qui reste avant l’App Store

Bloqué, il manque une information que seul le propriétaire peut donner :

18. Liens universels `invoravenue.com`. Il faut l’identifiant d’équipe Apple.
19. Sentry. Il faut le DSN du projet. Le champ `VITE_SENTRY_DSN` est vide.

Mis en attente par le propriétaire, ne pas les faire sans un nouvel ordre :

1. Fait. Éditeur : entreprise individuelle NDIAYE MAMADOU, NINEA 011136357, RCCM SN DKR 2024 A 13065, Yoff Quartier Ouest Foire villa n° 29, Dakar, +221 77 722 37 55. Écrit dans `apps/mobile/lib/legal-copy.ts` et `supabase/functions/_shared/legal-docs.ts`. Pas de nom commercial INVORA sur l’avis. Le WhatsApp public reste +221 78 464 15 65.
2. Conditions de vente, mentions légales et texte de remboursement validés par un avocat.
4. La suppression de compte retire aussi les numéros restés sur les invitations.
5. Retirer les comptes de test qui reçoivent des crédits sans paiement.
6. Passer PayTech en production et refuser un montant différent du prix.
7. Retirer « mode test » des textes. Les textes légaux disent encore que PayTech est en test. Ne pas les changer tant que le point 6 est en attente.
16. L’écran partenaire doit dire la même chose que le parrainage.
17. WhatsApp. Le numéro `+221 78 464 15 65` (`1521589797701679`) est `VERIFIED` et `CONNECTED` depuis le 5 décembre 2026. Le compte INVORA ACCESS (`1139655745359249`) est `ACTIVE`, examen `APPROVED`. L’application `INVORA Business Messaging` (`29548356938147615`) est abonnée. Les modèles Utilitaire en français `APPROVED` : `invora_serie_entete` (invitations, actif depuis le 8 décembre 2026), `invora_invitation_entete`, `invora_invitation_bouton`, `invora_rappel_bouton`, `invora_billet_bouton`, `invora_lien_bouton`. Ne pas les recréer ni les modifier : une modification les renvoie en examen. `invora_serie_entete` : image officielle, phrase pour tout événement, le code dans le prénom, consigne de saisir cette série puis le numéro WhatsApp, bouton Voir mon accès. Meta refuse un bouton « copier le code » et le mot « code secret ». Le jeton sans expiration est dans `.env.whatsapp`. La ligne de commande Supabase reste inutilisable (`Invalid access token`) : les fonctions se déploient depuis le tableau de bord. `EXPO_PUBLIC_WHATSAPP_CLOUD=1` est allumé. Le bouton WhatsApp de la carte ouvre encore le téléphone. Le code secret est ajouté au prénom par `enqueue_inviter_distributions` (« Bonjour Nom, code XXXXXX »). Les rappels restent des notifications dans l’application, pas un message WhatsApp. `notification-dispatch` et `invite-distribute` envoient `invora_serie_entete` avec l’image `https://invoravenue.com/brand/invora-acces-officiel.jpg`. L’entreprise n’est pas vérifiée.
20. Compte Apple Developer et création de l’application dans App Store Connect.
21. `eas init` avec le vrai identifiant du projet.
22. Fiche du store : texte, captures iPhone, catégorie, âge, URL d’assistance, URL de confidentialité.
23. Compte de démo pour le reviewer.
24. Note de revue : les paiements passent par PayTech.
25. Identifiants Apple branchés dans la soumission.
26. Build iOS de production.
27. Envoi sur l’App Store.

Déjà faits, ne pas les refaire : 3, 8, 9, 10, 11, 12, 13, 14, 15, la grille de crédits, le domaine, le courrier et l’envoi Resend.

## Interdits tant qu’un ordre contraire n’est pas donné

- Pas de paiement réel, pas de remboursement PayTech, pas d’envoi WhatsApp.
- PayTech reste en `test`. Le montant d’essai 100 à 150 FCFA reste accepté quand `p_allow_test_amount` est vrai.
- Ne pas imprimer de secret, de jeton, de mot de passe ou de clé.
- Ne pas committer `.env`, `apps/mobile/.env`, `supabase/functions/.env`.
- Ne pas modifier le DNS qui marche, et ne pas pointer le MX vers Resend.
- Ne pas redessiner la Mother Card ni `OfficialAccessPass`.
- Ne pas recréer le canvas d’audit.
- Docker et Supabase local restent inutilisables ici. La simulation de six événements organisateur aussi.
- Le plan de salle à 10 000 FCFA est un paiement que le propriétaire fait lui-même. Ne pas le lancer.

## Fichiers à connaître

- Grille : `apps/mobile/lib/invora-credits.ts`, `src/lib/invora-official-tariff.ts`, `src/integration/lovable/finance-mock.ts`, `src/services/payment.service.ts`.
- Paiement billet : `apps/mobile/services/ticket-checkout.service.ts`, `apps/mobile/components/visitor/TicketCheckoutWorkspace.tsx`, `supabase/functions/ticket-purchase-initiate/index.ts`, `supabase/functions/ticket-purchase-initiate-web/index.ts`.
- Annulation : `apps/mobile/services/access-cancellation.service.ts`, `apps/mobile/components/event-hub/CancellationInbox.tsx`, `apps/mobile/components/wallet/WalletAccessActions.tsx`.
- QR vivant : `apps/mobile/components/wallet/SmartWalletCard.tsx`, `src/hooks/useLiveEntryQr.ts`.
- Adresse publique des liens : `apps/mobile/lib/public-claim-url.ts`. La base officielle est `https://invoravenue.com`.
- Chemins invité : `/i/`, `/invite/`, `/billetterie/`, `/explorer/etablissement/`, `/ticket/`, `/r/`.
- Autorisation des liens dans les e-mails : `supabase/functions/_shared/notification-providers.ts`. Hôtes permis : `invora-claim.vercel.app`, `invoravenue.com`, `www.invoravenue.com`.
