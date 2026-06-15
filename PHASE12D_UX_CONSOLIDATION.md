# Phase 12D — UX consolidation & simplification produit

## Objectif

Réduire la charge cognitive sans nouvelle fonctionnalité backend : vocabulaire unique, moins d’écrans, analytics consolidés, studio plus court, dashboard orienté action.

## P0 — Vocabulaire officiel

Fichier central : `src/integration/lovable/product-vocabulary.ts` (`VOCAB`).

| Terme officiel | Remplace |
|----------------|----------|
| Expérience | événement, event |
| Wallet | Mes accès, INVORA Pass |
| Diffusion | rayonner, promotion |
| Détenteur d’accès | participant (UI) |

`product-copy.ts` aligné (Wallet, flux studio, descriptions wallet).

## P0 — Analytics expérience consolidés

- **Une page** : `/evenements/:id/analytics` → `ExperienceAnalyticsPage`
- **Filtres** : Vue globale · INVITER · VENDRE · Diffusion · Scanner (`?view=`)
- **Redirects** : anciennes routes `inviter/analytics`, `vendre/analytics`, `scanner/analytics`
- **Wallet** : `/mes-acces/analytics` reste **statistiques personnelles** uniquement

## P0 — Réduction des hubs

Navigation cible :

```
Tableau de bord → Expérience → INVITER | VENDRE | Diffusion | Scanner
```

- `/evenements/:id/inviter` → redirect **invités** (plus de hub INVITER)
- `/evenements/:id/vendre` → redirect **billets** (plus de hub VENDRE)
- Hub expérience allégé : onglets espaces + actions, sans journey strip ni stats en tête

`lovableEventInviter()` et `lovableEventVendre()` pointent vers l’action principale.

## P1 — Écrans retirés (routes)

| Route | Comportement |
|-------|----------------|
| `/parcours` | Redirect → `/accueil` |
| `/design/diversity` | Redirect → `/creer` |
| `/u/:universe` | Redirect → `/creer` ou `/accueil` |

Fichiers legacy conservés dans le repo mais plus montés dans le routeur principal.

## P1 — Studio 3 étapes (Phase 12D simplification)

`STUDIO_STEPS = 3` :

1. **Informations** — nom, date, lieu, description, photo (galerie / appareil photo + aperçu)  
2. **Type et visibilité** — deux blocs séparés : type **Inviter** ou **Vendre** (parcours métier) · visibilité **Privé / Non listé / Public** (découverte)  
3. **Résumé** — écran de publication final (aucun re-choix Inviter/Vendre)

Composants : `src/components/lovable/studio/*` · copy : `STUDIO_TYPE_OPTIONS`, `STUDIO_VISIBILITY_OPTIONS` dans `product-copy.ts`.

Design avancé : après publication, depuis l’expérience (`/design`).

## P1 — Dashboard intelligent

`AccountDashboardPage` : bloc **À faire maintenant** (expérience, invitations, billets, scan, campagnes) avant la vue d’ensemble chiffrée.

## P1 — Mobile first

- CTA publication / continuation en bas sticky sur le studio  
- Une action principale par espace (invités, billets, scan)  
- Moins de 3 niveaux pour les parcours critiques  

## P2 — Polish

- États chargement / vide sur analytics consolidés  
- Hub expérience : message « Pourquoi suis-je ici » implicite via onglets + actions  
- Copy cohérente sur pages publiques billet / wallet  

## Phase 12D.1 — Simplification finale

Rapport : `PHASE12D1_UX_FLOWS_REPORT.md`

- Studio : **INVITER / VENDRE** seulement (visibilité auto privé / public)
- Hub : 4 espaces + CTA (`EventHubSpaces.tsx`)
- Distribution : statuts, copier lien, WhatsApp, email, SMS, tout envoyer
- Dashboard : « À faire maintenant » guidé
- Publication → `/experiences/:id`

## P0 — Publication studio (correctif forensique)

Rapport détaillé : `PHASE12D_PUBLISH_FORENSIC_REPORT.md`.

Causes racines corrigées :

- **RPC `create_experience`** : `gen_random_bytes` → `gen_random_uuid()` (migration `20250601000018`) — voir `PHASE12D_FIX_CREATE_EXPERIENCE_RPC.md`  
- `capacity: 0` rejeté par Postgres → capacity omise si ≤ 0  
- Cache `organizer-events` stale → `invalidateQueries` + `refetch` avant navigation  
- `ExperienceRouteGuard` bloquait le hub → liste à jour avant `navigate(/evenements/:id)`  
- Retours silencieux (timeout UI 15s, reset `publishing` sans toast) → supprimés  
- Logs temporaires `[PUBLISH] CLICK` … `SUCCESS` + `[PUBLISH ERROR]` dans la console  

## Validation

Un nouvel utilisateur doit identifier en < 60 s :

- **Expérience** = ce qu’on organise  
- **Wallet** = où vivent les accès  
- **INVITER / VENDRE / Diffusion / Scanner** = espaces d’action  

## Fichiers clés

- `ExperienceAnalyticsPage.tsx`
- `LegacyRouteRedirects.tsx` (redirects 12D)
- `AccountDashboardPage.tsx`, `EventHubPage.tsx`, `CreerPage.tsx`
- `product-vocabulary.ts`, `product-copy.ts`
- `routes.tsx` (manifest `phase12d-ux-consolidation`)
