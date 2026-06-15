# SCREEN_FLOW — Cartographie INVORA

Généré : 2026-06-04

## Parcours principal (ordonné)

```
Accueil / Welcome
  route: /
↓
Connexion
  route: /auth
↓
Tableau de bord
  route: /accueil
↓
Créer — Informations (étape 1)
  route: /creer
↓
Créer — Type (étape 2)
  route: /creer
↓
Créer — Résumé (étape 3)
  route: /creer
↓
Publication → Hub expérience
  route: /evenements/audit-event-id
↓
INVITER — Invités
  route: /evenements/audit-event-id/inviter/guests
↓
INVITER — Distribuer
  route: /evenements/audit-event-id/inviter/distribuer
```

---

## AUTH

### Welcome

| Champ | Valeur |
|-------|--------|
| Route | `/` |
| Type | page |
| Composant | WelcomePage |
| Parcours | AUTH |
| Écran précédent | — |
| Écran suivant | Authentification (`/auth`) |

![Welcome](./screenshots/root.png)

### Authentification

| Champ | Valeur |
|-------|--------|
| Route | `/auth` |
| Type | page |
| Composant | AuthPage |
| Parcours | AUTH |
| Écran précédent | Welcome (`/`) |
| Écran suivant | Tableau de bord (`/accueil`) |

![Authentification](./screenshots/auth.png)

### 404

| Champ | Valeur |
|-------|--------|
| Route | `/route-inexistante-audit` |
| Type | page |
| Composant | NotFoundPage |
| Parcours | AUTH |
| Écran précédent | /acces alias (`/acces`) |
| Écran suivant | — |

![404](./screenshots/route-inexistante-audit.png)

## DASHBOARD

### Tableau de bord

| Champ | Valeur |
|-------|--------|
| Route | `/accueil` |
| Type | page |
| Composant | AccountDashboardPage |
| Parcours | DASHBOARD |
| Écran précédent | Authentification (`/auth`) |
| Écran suivant | Mes expériences (`/evenements`) |

![Tableau de bord](./screenshots/accueil.png)

### Parcours (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/parcours` |
| Type | redirect |
| Composant | ParcoursRedirect |
| Parcours | DASHBOARD |
| Écran précédent | Redirect partenaire (`/p/AUDIT/audit-event-id`) |
| Écran suivant | Raccourci /u/inviter (`/u/inviter`) |

![Parcours (legacy)](./screenshots/parcours.png)

## EXPERIENCES

### Mes expériences

| Champ | Valeur |
|-------|--------|
| Route | `/evenements` |
| Type | page |
| Composant | EvenementsPage |
| Parcours | EXPERIENCES |
| Écran précédent | Tableau de bord (`/accueil`) |
| Écran suivant | Studio — Créer (`/creer`) |

![Mes expériences](./screenshots/evenements.png)

### Hub expérience

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id` |
| Type | page |
| Composant | EventHubPage |
| Parcours | EXPERIENCES |
| Écran précédent | Studio — Résumé (`/creer`) |
| Écran suivant | Hub (alias) (`/experiences/audit-event-id`) |

![Hub expérience](./screenshots/evenements__audit-event-id.png)

### Hub (alias)

| Champ | Valeur |
|-------|--------|
| Route | `/experiences/audit-event-id` |
| Type | redirect |
| Composant | ExperiencesAliasRedirect |
| Parcours | EXPERIENCES |
| Écran précédent | Hub expérience (`/evenements/audit-event-id`) |
| Écran suivant | Analytics expérience (`/evenements/audit-event-id/analytics`) |

![Hub (alias)](./screenshots/experiences__audit-event-id.png)

### Analytics expérience

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/analytics` |
| Type | page |
| Composant | ExperienceAnalyticsPage |
| Parcours | EXPERIENCES |
| Écran précédent | Hub (alias) (`/experiences/audit-event-id`) |
| Écran suivant | Design studio (`/evenements/audit-event-id/design`) |

![Analytics expérience](./screenshots/evenements__audit-event-id__analytics.png)

### Design studio

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/design` |
| Type | page |
| Composant | DesignStudioPage |
| Parcours | EXPERIENCES |
| Écran précédent | Analytics expérience (`/evenements/audit-event-id/analytics`) |
| Écran suivant | Invités (`/evenements/audit-event-id/inviter/guests`) |

![Design studio](./screenshots/evenements__audit-event-id__design.png)

## CREATION

### Studio — Créer

| Champ | Valeur |
|-------|--------|
| Route | `/creer` |
| Type | page |
| Composant | CreerPage |
| Parcours | CREATION |
| Écran précédent | Mes expériences (`/evenements`) |
| Écran suivant | Studio — Type (`/creer`) |
| Notes | Étapes 1-3 via UI |

![Studio — Créer](./screenshots/creer.png)

### Studio — Type

| Champ | Valeur |
|-------|--------|
| Route | `/creer` |
| Type | page |
| Composant | — |
| Parcours | CREATION |
| Écran précédent | Studio — Créer (`/creer`) |
| Écran suivant | Studio — Résumé (`/creer`) |
| Notes | Même route, étape 2 (manuel) |

![Studio — Type](./screenshots/creer.png)

### Studio — Résumé

| Champ | Valeur |
|-------|--------|
| Route | `/creer` |
| Type | page |
| Composant | — |
| Parcours | CREATION |
| Écran précédent | Studio — Type (`/creer`) |
| Écran suivant | Hub expérience (`/evenements/audit-event-id`) |
| Notes | Même route, étape 3 (manuel) |

![Studio — Résumé](./screenshots/creer.png)

### Raccourci /u/inviter

| Champ | Valeur |
|-------|--------|
| Route | `/u/inviter` |
| Type | redirect |
| Composant | UniverseShortcutRedirect |
| Parcours | CREATION |
| Écran précédent | Parcours (legacy) (`/parcours`) |
| Écran suivant | Raccourci /u/vendre (`/u/vendre`) |

![Raccourci /u/inviter](./screenshots/u__inviter.png)

### Raccourci /u/vendre

| Champ | Valeur |
|-------|--------|
| Route | `/u/vendre` |
| Type | redirect |
| Composant | UniverseShortcutRedirect |
| Parcours | CREATION |
| Écran précédent | Raccourci /u/inviter (`/u/inviter`) |
| Écran suivant | Design diversity (legacy) (`/design/diversity`) |

![Raccourci /u/vendre](./screenshots/u__vendre.png)

### Design diversity (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/design/diversity` |
| Type | redirect |
| Composant | DesignDiversityRedirect |
| Parcours | CREATION |
| Écran précédent | Raccourci /u/vendre (`/u/vendre`) |
| Écran suivant | /acces alias (`/acces`) |

![Design diversity (legacy)](./screenshots/design__diversity.png)

## INVITER

### Invités

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/inviter/guests` |
| Type | page |
| Composant | InviterGuestsPage |
| Parcours | INVITER |
| Écran précédent | Design studio (`/evenements/audit-event-id/design`) |
| Écran suivant | Distribuer accès (`/evenements/audit-event-id/inviter/distribuer`) |

![Invités](./screenshots/evenements__audit-event-id__inviter__guests.png)

### Distribuer accès

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/inviter/distribuer` |
| Type | page |
| Composant | InviterDistributePage |
| Parcours | INVITER |
| Écran précédent | Invités (`/evenements/audit-event-id/inviter/guests`) |
| Écran suivant | Tarifs INVITER (`/evenements/audit-event-id/inviter/tarifs`) |

![Distribuer accès](./screenshots/evenements__audit-event-id__inviter__distribuer.png)

### Tarifs INVITER

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/inviter/tarifs` |
| Type | page |
| Composant | InviterPricingPage |
| Parcours | INVITER |
| Écran précédent | Distribuer accès (`/evenements/audit-event-id/inviter/distribuer`) |
| Écran suivant | Hub INVITER (legacy) (`/evenements/audit-event-id/inviter`) |

![Tarifs INVITER](./screenshots/evenements__audit-event-id__inviter__tarifs.png)

### Hub INVITER (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/inviter` |
| Type | redirect |
| Composant | InviterHubRedirect |
| Parcours | INVITER |
| Écran précédent | Tarifs INVITER (`/evenements/audit-event-id/inviter/tarifs`) |
| Écran suivant | Analytics INVITER (legacy) (`/evenements/audit-event-id/inviter/analytics`) |

![Hub INVITER (legacy)](./screenshots/evenements__audit-event-id__inviter.png)

### Analytics INVITER (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/inviter/analytics` |
| Type | redirect |
| Composant | InviterAnalyticsRedirect |
| Parcours | INVITER |
| Écran précédent | Hub INVITER (legacy) (`/evenements/audit-event-id/inviter`) |
| Écran suivant | Billets (`/evenements/audit-event-id/vendre/billets`) |

![Analytics INVITER (legacy)](./screenshots/evenements__audit-event-id__inviter__analytics.png)

### Invitation publique

| Champ | Valeur |
|-------|--------|
| Route | `/invite/audit-invite-token` |
| Type | page |
| Composant | InvitePublicPage |
| Parcours | INVITER |
| Écran précédent | Analytics partenaire (`/partenaires/analytics`) |
| Écran suivant | Billetterie publique (`/billetterie/audit-event-id`) |

![Invitation publique](./screenshots/invite__audit-invite-token.png)

## VENDRE

### Billets

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/vendre/billets` |
| Type | page |
| Composant | VendreTicketsPage |
| Parcours | VENDRE |
| Écran précédent | Analytics INVITER (legacy) (`/evenements/audit-event-id/inviter/analytics`) |
| Écran suivant | Publier billetterie (`/evenements/audit-event-id/vendre/publier`) |

![Billets](./screenshots/evenements__audit-event-id__vendre__billets.png)

### Publier billetterie

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/vendre/publier` |
| Type | page |
| Composant | VendrePublishPage |
| Parcours | VENDRE |
| Écran précédent | Billets (`/evenements/audit-event-id/vendre/billets`) |
| Écran suivant | Hub VENDRE (legacy) (`/evenements/audit-event-id/vendre`) |

![Publier billetterie](./screenshots/evenements__audit-event-id__vendre__publier.png)

### Hub VENDRE (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/vendre` |
| Type | redirect |
| Composant | VendreHubRedirect |
| Parcours | VENDRE |
| Écran précédent | Publier billetterie (`/evenements/audit-event-id/vendre/publier`) |
| Écran suivant | Analytics VENDRE (legacy) (`/evenements/audit-event-id/vendre/analytics`) |

![Hub VENDRE (legacy)](./screenshots/evenements__audit-event-id__vendre.png)

### Analytics VENDRE (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/vendre/analytics` |
| Type | redirect |
| Composant | VendreAnalyticsRedirect |
| Parcours | VENDRE |
| Écran précédent | Hub VENDRE (legacy) (`/evenements/audit-event-id/vendre`) |
| Écran suivant | Diffusion (`/evenements/audit-event-id/diffusion`) |

![Analytics VENDRE (legacy)](./screenshots/evenements__audit-event-id__vendre__analytics.png)

### Billetterie publique

| Champ | Valeur |
|-------|--------|
| Route | `/billetterie/audit-event-id` |
| Type | page |
| Composant | PublicTicketingPage |
| Parcours | VENDRE |
| Écran précédent | Invitation publique (`/invite/audit-invite-token`) |
| Écran suivant | Achat billet (`/billetterie/audit-event-id/acheter`) |

![Billetterie publique](./screenshots/billetterie__audit-event-id.png)

### Achat billet

| Champ | Valeur |
|-------|--------|
| Route | `/billetterie/audit-event-id/acheter` |
| Type | page |
| Composant | TicketPurchasePage |
| Parcours | VENDRE |
| Écran précédent | Billetterie publique (`/billetterie/audit-event-id`) |
| Écran suivant | Checkout (`/checkout/audit-attempt-id`) |

![Achat billet](./screenshots/billetterie__audit-event-id__acheter.png)

### Checkout

| Champ | Valeur |
|-------|--------|
| Route | `/checkout/audit-attempt-id` |
| Type | page |
| Composant | CheckoutPage |
| Parcours | VENDRE |
| Écran précédent | Achat billet (`/billetterie/audit-event-id/acheter`) |
| Écran suivant | Statut paiement (`/paiement/statut/audit-attempt-id`) |

![Checkout](./screenshots/checkout__audit-attempt-id.png)

### Statut paiement

| Champ | Valeur |
|-------|--------|
| Route | `/paiement/statut/audit-attempt-id` |
| Type | page |
| Composant | PaymentStatusPage |
| Parcours | VENDRE |
| Écran précédent | Checkout (`/checkout/audit-attempt-id`) |
| Écran suivant | Billet public (`/ticket/audit-invite-token`) |

![Statut paiement](./screenshots/paiement__statut__audit-attempt-id.png)

## DIFFUSION

### Diffusion

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/diffusion` |
| Type | page |
| Composant | DiffusionHubPage |
| Parcours | DIFFUSION |
| Écran précédent | Analytics VENDRE (legacy) (`/evenements/audit-event-id/vendre/analytics`) |
| Écran suivant | Partenaires (`/evenements/audit-event-id/diffusion/partenaires`) |

![Diffusion](./screenshots/evenements__audit-event-id__diffusion.png)

### Partenaires

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/diffusion/partenaires` |
| Type | page |
| Composant | DiffusionPartenairesPage |
| Parcours | DIFFUSION |
| Écran précédent | Diffusion (`/evenements/audit-event-id/diffusion`) |
| Écran suivant | Médias (`/evenements/audit-event-id/diffusion/medias`) |

![Partenaires](./screenshots/evenements__audit-event-id__diffusion__partenaires.png)

### Médias

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/diffusion/medias` |
| Type | page |
| Composant | EventMediasPage |
| Parcours | DIFFUSION |
| Écran précédent | Partenaires (`/evenements/audit-event-id/diffusion/partenaires`) |
| Écran suivant | Rayonner (legacy) (`/evenements/audit-event-id/rayonner`) |

![Médias](./screenshots/evenements__audit-event-id__diffusion__medias.png)

### Rayonner (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/rayonner` |
| Type | redirect |
| Composant | RayonnerToDiffusionRedirect |
| Parcours | DIFFUSION |
| Écran précédent | Médias (`/evenements/audit-event-id/diffusion/medias`) |
| Écran suivant | Médias legacy (`/evenements/audit-event-id/medias`) |

![Rayonner (legacy)](./screenshots/evenements__audit-event-id__rayonner.png)

### Médias legacy

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/medias` |
| Type | redirect |
| Composant | MediasLegacyRedirect |
| Parcours | DIFFUSION |
| Écran précédent | Rayonner (legacy) (`/evenements/audit-event-id/rayonner`) |
| Écran suivant | Scanner (`/evenements/audit-event-id/scanner`) |

![Médias legacy](./screenshots/evenements__audit-event-id__medias.png)

### Collaborations

| Champ | Valeur |
|-------|--------|
| Route | `/collaborations` |
| Type | page |
| Composant | CollaborationsPage |
| Parcours | DIFFUSION |
| Écran précédent | Rapports finance (`/finance/rapports`) |
| Écran suivant | Partenaires (legacy) (`/partenaires`) |

![Collaborations](./screenshots/collaborations.png)

### Partenaires (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/partenaires` |
| Type | redirect |
| Composant | PartenairesRootRedirect |
| Parcours | DIFFUSION |
| Écran précédent | Collaborations (`/collaborations`) |
| Écran suivant | Campagne partenaire (`/partenaires/campagnes/audit-campaign-id`) |

![Partenaires (legacy)](./screenshots/partenaires.png)

### Campagne partenaire

| Champ | Valeur |
|-------|--------|
| Route | `/partenaires/campagnes/audit-campaign-id` |
| Type | page |
| Composant | PartnerCampaignPage |
| Parcours | DIFFUSION |
| Écran précédent | Partenaires (legacy) (`/partenaires`) |
| Écran suivant | Wallet partenaire (`/partenaires/wallet`) |

![Campagne partenaire](./screenshots/partenaires__campagnes__audit-campaign-id.png)

### Wallet partenaire

| Champ | Valeur |
|-------|--------|
| Route | `/partenaires/wallet` |
| Type | page |
| Composant | PartnerWalletPage |
| Parcours | DIFFUSION |
| Écran précédent | Campagne partenaire (`/partenaires/campagnes/audit-campaign-id`) |
| Écran suivant | Retraits partenaire (`/partenaires/retraits`) |

![Wallet partenaire](./screenshots/partenaires__wallet.png)

### Retraits partenaire

| Champ | Valeur |
|-------|--------|
| Route | `/partenaires/retraits` |
| Type | page |
| Composant | PartnerWithdrawalsPage |
| Parcours | DIFFUSION |
| Écran précédent | Wallet partenaire (`/partenaires/wallet`) |
| Écran suivant | Analytics partenaire (`/partenaires/analytics`) |

![Retraits partenaire](./screenshots/partenaires__retraits.png)

### Analytics partenaire

| Champ | Valeur |
|-------|--------|
| Route | `/partenaires/analytics` |
| Type | page |
| Composant | PartnerAnalyticsPage |
| Parcours | DIFFUSION |
| Écran précédent | Retraits partenaire (`/partenaires/retraits`) |
| Écran suivant | Invitation publique (`/invite/audit-invite-token`) |

![Analytics partenaire](./screenshots/partenaires__analytics.png)

### Redirect partenaire

| Champ | Valeur |
|-------|--------|
| Route | `/p/AUDIT/audit-event-id` |
| Type | page |
| Composant | PartnerRedirectPage |
| Parcours | DIFFUSION |
| Écran précédent | Billet public (`/ticket/audit-invite-token`) |
| Écran suivant | Parcours (legacy) (`/parcours`) |

![Redirect partenaire](./screenshots/p__AUDIT__audit-event-id.png)

## SCANNER

### Scanner

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/scanner` |
| Type | page |
| Composant | ScannerPage |
| Parcours | SCANNER |
| Écran précédent | Médias legacy (`/evenements/audit-event-id/medias`) |
| Écran suivant | Historique scan (`/evenements/audit-event-id/scanner/historique`) |

![Scanner](./screenshots/evenements__audit-event-id__scanner.png)

### Historique scan

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/scanner/historique` |
| Type | page |
| Composant | ScannerHistoryPage |
| Parcours | SCANNER |
| Écran précédent | Scanner (`/evenements/audit-event-id/scanner`) |
| Écran suivant | Recherche scan (`/evenements/audit-event-id/scanner/recherche`) |

![Historique scan](./screenshots/evenements__audit-event-id__scanner__historique.png)

### Recherche scan

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/scanner/recherche` |
| Type | page |
| Composant | ScannerSearchPage |
| Parcours | SCANNER |
| Écran précédent | Historique scan (`/evenements/audit-event-id/scanner/historique`) |
| Écran suivant | Analytics scanner (legacy) (`/evenements/audit-event-id/scanner/analytics`) |

![Recherche scan](./screenshots/evenements__audit-event-id__scanner__recherche.png)

### Analytics scanner (legacy)

| Champ | Valeur |
|-------|--------|
| Route | `/evenements/audit-event-id/scanner/analytics` |
| Type | redirect |
| Composant | ScannerAnalyticsRedirect |
| Parcours | SCANNER |
| Écran précédent | Recherche scan (`/evenements/audit-event-id/scanner/recherche`) |
| Écran suivant | Scanner global (`/scanner`) |

![Analytics scanner (legacy)](./screenshots/evenements__audit-event-id__scanner__analytics.png)

### Scanner global

| Champ | Valeur |
|-------|--------|
| Route | `/scanner` |
| Type | redirect |
| Composant | GlobalScannerRedirect |
| Parcours | SCANNER |
| Écran précédent | Analytics scanner (legacy) (`/evenements/audit-event-id/scanner/analytics`) |
| Écran suivant | Wallet / Mes accès (`/mes-acces`) |

![Scanner global](./screenshots/scanner.png)

## WALLET

### Wallet / Mes accès

| Champ | Valeur |
|-------|--------|
| Route | `/mes-acces` |
| Type | page |
| Composant | AccesPage |
| Parcours | WALLET |
| Écran précédent | Scanner global (`/scanner`) |
| Écran suivant | Détail accès (`/mes-acces/audit-access-id`) |

![Wallet / Mes accès](./screenshots/mes-acces.png)

### Détail accès

| Champ | Valeur |
|-------|--------|
| Route | `/mes-acces/audit-access-id` |
| Type | page |
| Composant | AccessDetailPage |
| Parcours | WALLET |
| Écran précédent | Wallet / Mes accès (`/mes-acces`) |
| Écran suivant | Historique wallet (`/mes-acces/historique`) |

![Détail accès](./screenshots/mes-acces__audit-access-id.png)

### Historique wallet

| Champ | Valeur |
|-------|--------|
| Route | `/mes-acces/historique` |
| Type | page |
| Composant | WalletHistoryPage |
| Parcours | WALLET |
| Écran précédent | Détail accès (`/mes-acces/audit-access-id`) |
| Écran suivant | Analytics wallet (`/mes-acces/analytics`) |

![Historique wallet](./screenshots/mes-acces__historique.png)

### Analytics wallet

| Champ | Valeur |
|-------|--------|
| Route | `/mes-acces/analytics` |
| Type | page |
| Composant | WalletAnalyticsPage |
| Parcours | WALLET |
| Écran précédent | Historique wallet (`/mes-acces/historique`) |
| Écran suivant | Recherche wallet (`/mes-acces/recherche`) |

![Analytics wallet](./screenshots/mes-acces__analytics.png)

### Recherche wallet

| Champ | Valeur |
|-------|--------|
| Route | `/mes-acces/recherche` |
| Type | page |
| Composant | WalletSearchPage |
| Parcours | WALLET |
| Écran précédent | Analytics wallet (`/mes-acces/analytics`) |
| Écran suivant | Wallet redirect (`/wallet`) |

![Recherche wallet](./screenshots/mes-acces__recherche.png)

### Wallet redirect

| Champ | Valeur |
|-------|--------|
| Route | `/wallet` |
| Type | redirect |
| Composant | WalletRouteRedirect |
| Parcours | WALLET |
| Écran précédent | Recherche wallet (`/mes-acces/recherche`) |
| Écran suivant | Paramètres (`/parametres`) |

![Wallet redirect](./screenshots/wallet.png)

### Billet public

| Champ | Valeur |
|-------|--------|
| Route | `/ticket/audit-invite-token` |
| Type | page |
| Composant | TicketPublicPage |
| Parcours | WALLET |
| Écran précédent | Statut paiement (`/paiement/statut/audit-attempt-id`) |
| Écran suivant | Redirect partenaire (`/p/AUDIT/audit-event-id`) |

![Billet public](./screenshots/ticket__audit-invite-token.png)

### /acces alias

| Champ | Valeur |
|-------|--------|
| Route | `/acces` |
| Type | page |
| Composant | AccesPage |
| Parcours | WALLET |
| Écran précédent | Design diversity (legacy) (`/design/diversity`) |
| Écran suivant | 404 (`/route-inexistante-audit`) |
| Notes | Doublon /mes-acces |

![/acces alias](./screenshots/acces.png)

## PARAMETRES

### Paramètres

| Champ | Valeur |
|-------|--------|
| Route | `/parametres` |
| Type | page |
| Composant | ParametresPage |
| Parcours | PARAMETRES |
| Écran précédent | Wallet redirect (`/wallet`) |
| Écran suivant | Finance (`/finance`) |

![Paramètres](./screenshots/parametres.png)

### Finance

| Champ | Valeur |
|-------|--------|
| Route | `/finance` |
| Type | page |
| Composant | OrganizerFinancePage |
| Parcours | PARAMETRES |
| Écran précédent | Paramètres (`/parametres`) |
| Écran suivant | Rapports finance (`/finance/rapports`) |

![Finance](./screenshots/finance.png)

### Rapports finance

| Champ | Valeur |
|-------|--------|
| Route | `/finance/rapports` |
| Type | page |
| Composant | FinanceReportsPage |
| Parcours | PARAMETRES |
| Écran précédent | Finance (`/finance`) |
| Écran suivant | Collaborations (`/collaborations`) |

![Rapports finance](./screenshots/finance__rapports.png)
