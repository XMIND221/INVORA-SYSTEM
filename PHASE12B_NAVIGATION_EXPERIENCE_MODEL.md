# PHASE 12B — Navigation & modèle expérience

**Date :** 2026-06-02  
**Statut :** implémenté (frontend uniquement)

## Livré

| Étape | Réalisation |
|-------|-------------|
| 1 Dashboard | `AccountDashboardPage` — Continuer, expériences, wallet, collaborations, activité |
| 2 Bottom nav | `ACCOUNT_NAV` : Accueil · Expériences · Wallet · Créer · Paramètres |
| 3 Welcome rôles | `WelcomePage` → auth / dashboard ; `invora.role` supprimé |
| 4 Hub expérience | `EventSpaceTabs` — INVITER · VENDRE · DIFFUSION · SCANNER |
| 5 Scanner | `/evenements/:id/scanner/*` + redirects `/scanner` |
| 6 DIFFUSION | `DiffusionHubPage` fusion ; redirects `/rayonner` |
| 7 Partenaires | `/collaborations` + `/evenements/:id/diffusion/partenaires` |
| 8 Permissions | `ExperienceRouteGuard` + `useAccountExperiences` + `event_roles` |
| 9 Renommages | Mes expériences, Diffusion, Permissions, Détenteur d’accès |

## Routes clés

- `/accueil` — tableau de bord compte
- `/evenements` — liste (alias `/experiences/*`)
- `/wallet` → redirect `/mes-acces`
- `/evenements/:id` — hub + onglets espaces
- `/evenements/:id/diffusion`
- `/evenements/:id/scanner`
- `/collaborations` — campagnes partenaire
- `/partenaires` → redirect collaborations

## Non modifié (conforme périmètre)

- Moteurs métier, RPC, tables Supabase
- Routes publiques, checkout, paiement
- Logique scanner / wallet / partner / vendre (services inchangés)

## Fichiers principaux

- `src/pages/lovable/AccountDashboardPage.tsx`
- `src/integration/lovable/account-navigation.ts`
- `src/components/lovable/ExperienceRouteGuard.tsx`
- `src/components/lovable/EventSpaceTabs.tsx`
- `src/hooks/useAccountExperiences.ts`
- `src/services/event-roles.service.ts`
- `src/integration/lovable/routes.tsx`
