# INVORA — Inventaire des écrans

Application mobile-first iPhone (390×844). Dark mode uniquement. Français. Mock data uniquement (aucun backend).

## Navigation
- **Tab bar (4 + FAB)** : `/accueil` · `/evenements` (FAB → `/evenements/create/intent`) · `/wallet` · `/compte`
- **Masqués (accessibles par liens)** : `/scanner`, `/finance/*`

## Inventaire complet

| ID | Route | Fichier | Univers | Parcours |
|----|-------|---------|---------|----------|
| —  | `/` | `src/routes/index.tsx` | — | Splash (redirect `/accueil`) |
| A1 | `/auth/enter` | `src/routes/auth.enter.tsx` | — | 1, 2 |
| A2 | `/auth/verify` | `src/routes/auth.verify.tsx` | — | 1, 2 |
| A3 | `/auth/password` | `src/routes/auth.password.tsx` | — | 1, 2 |
| B1 | `/accueil` | `src/routes/accueil.tsx` | — | 1, 2, 5 |
| C1 | `/evenements` | `src/routes/evenements.tsx` | — | 1, 2 |
| D1 | `/evenements/create/intent` | `src/routes/evenements.create.intent.tsx` | — | 1, 2 |
| D2 | `/evenements/create/gestion` | `src/routes/evenements.create.gestion.tsx` | — | 1, 2 |
| D3 | `/evenements/create/essentiel` | `src/routes/evenements.create.essentiel.tsx` | — | 1, 2 |
| D4 | `/evenements/create/participants` | `src/routes/evenements.create.participants.tsx` | — | 1, 2 |
| D5 | `/evenements/create/publish` | `src/routes/evenements.create.publish.tsx` | — | 1, 2 |
| D6 | `/evenements/create/publish/success` | `src/routes/evenements.create.publish.success.tsx` | — | 1, 2 |
| E1 | `/evenements/$id` | `src/routes/evenements.$id.tsx` | dual | 1, 2, 4 |
| E2 | `/evenements/$id/preparer` | `src/routes/evenements.$id.preparer.tsx` | dual | 1, 2 |
| E3 | `/evenements/$id/jour-j` | `src/routes/evenements.$id.jour-j.tsx` | dual | 1, 4 |
| E4 | `/evenements/$id/studio` | `app/(tabs)/evenements/[id]/studio.tsx` | vendre | Communication · Mother Card (INVITER redirige vers distribute) |
| E5 | `/evenements/$id/supports` | `src/routes/evenements.$id.supports.tsx` | — | — |
| E6 | `/evenements/$id/statistiques` | `src/routes/evenements.$id.statistiques.tsx` | dual | 2 |
| E7 | `/evenements/$id/scanner-share` | `src/routes/evenements.$id.scanner-share.tsx` | — | 4 |
| E8 | `/evenements/$id/activite` | `src/routes/evenements.$id.activite.tsx` | — | — |
| E9 | `/evenements/$id/parametres` | `src/routes/evenements.$id.parametres.tsx` | — | — |
| E10 | `/evenements/$id/collaborateurs` | `src/routes/evenements.$id.collaborateurs.tsx` | — | — |
| F1 | `/evenements/$id/mes-acces` | `src/routes/evenements.$id.mes-acces.tsx` | inviter | 1 |
| F2 | `/evenements/$id/mes-acces/$code` | `src/routes/evenements.$id.mes-acces.$code.tsx` | inviter | — |
| F3 | `/evenements/$id/invites` | `src/routes/evenements.$id.invites.tsx` | inviter | — |
| F4 | `/evenements/$id/invitations` | `src/routes/evenements.$id.invitations.tsx` | inviter | — |
| F5 | `/evenements/$id/equipe` | `src/routes/evenements.$id.equipe.tsx` | — | — |
| F6 | `/evenements/$id/equipe/members` | `src/routes/evenements.$id.equipe.members.tsx` | — | — |
| F7 | `/evenements/$id/equipe/roles` | `src/routes/evenements.$id.equipe.roles.tsx` | — | — |
| F8 | `/evenements/$id/equipe/journal` | `src/routes/evenements.$id.equipe.journal.tsx` | — | — |
| F9 | `/evenements/$id/equipe/distribute` | `src/routes/evenements.$id.equipe.distribute.tsx` | inviter | — |
| F10 | `/evenements/$id/pass-digitaux` | `src/routes/evenements.$id.pass-digitaux.tsx` | inviter | — |
| F11 | `/evenements/$id/mes-acces/distribute` | `app/(tabs)/evenements/[id]/mes-acces/distribute.tsx` | inviter | Distribution · invités & équipe |
| F12 | `/evenements/$id/badges` | `src/routes/evenements.$id.badges.tsx` | — | — |
| G1 | `/evenements/$id/billets` | `src/routes/evenements.$id.billets.tsx` | vendre | 2 |
| G2 | `/evenements/$id/billets/create` | `src/routes/evenements.$id.billets.create.tsx` | vendre | 2 |
| G3 | `/evenements/$id/billets/$typeId` | `src/routes/evenements.$id.billets.$typeId.tsx` | vendre | — |
| G4 | `/evenements/$id/participants` | `src/routes/evenements.$id.participants.tsx` | vendre | — |
| G5 | `/evenements/$id/wallet` | `src/routes/evenements.$id.wallet.tsx` | vendre | — |
| G6 | `/evenements/$id/partenaires` | `src/routes/evenements.$id.partenaires.tsx` | vendre | — |
| H1 | `/wallet` | `src/routes/wallet.tsx` | — | 3 |
| H2 | `/wallet/$id` | `src/routes/wallet.$id.tsx` | dual | 3 |
| H3 | `/wallet/history` | `src/routes/wallet.history.tsx` | — | — |
| I1 | `/scanner` | `src/routes/scanner.tsx` | — | 4 |
| I2 | `/scanner/result-valid` | `src/routes/scanner.result-valid.tsx` | — | 4 |
| I3 | `/scanner/result-denied` | `src/routes/scanner.result-denied.tsx` | — | 4 |
| J1 | `/compte` | `src/routes/compte.tsx` | — | 5 |
| J2 | `/compte/identite` | `src/routes/compte.identite.tsx` | — | 5 |
| J3 | `/compte/notifications` | `src/routes/compte.notifications.tsx` | — | — |
| J4 | `/compte/historique` | `src/routes/compte.historique.tsx` | — | — |
| J5 | `/compte/activite` | `src/routes/compte.activite.tsx` | — | — |
| J6 | `/compte/profil-public` | `src/routes/compte.profil-public.tsx` | — | — |
| J7 | `/compte/preferences` | `src/routes/compte.preferences.tsx` | — | — |
| J8 | `/compte/securite` | `src/routes/compte.securite.tsx` | — | — |
| K1 | `/finance` | `src/routes/finance.tsx` | — | 5 |
| K2 | `/finance/transactions` | `src/routes/finance.transactions.tsx` | — | 2, 5 |
| K3 | `/finance/retraits` | `src/routes/finance.retraits.tsx` | — | 5 |
| K4 | `/finance/partenaire` | `src/routes/finance.partenaire.tsx` | — | — |
| L1 | `/public` | `src/routes/public.tsx` | — | 3, 6 |
| L2 | `/public/claim` | `src/routes/public.claim.tsx` | — | 3 |
| L3 | `/public/access` | `src/routes/public.access.tsx` | — | — |
| L4 | `/public/ticket` | `src/routes/public.ticket.tsx` | — | — |
| L5 | `/public/pass` | `src/routes/public.pass.tsx` | — | — |
| L6 | `/public/passes` | `src/routes/public.passes.tsx` | — | — |
| L7 | `/public/scanner` | `src/routes/public.scanner.tsx` | — | — |
| L8 | `/public/partner` | `src/routes/public.partner.tsx` | — | 6 |
| L9 | `/public/team` | `src/routes/public.team.tsx` | — | — |
| L10 | `/public/collaborate` | `src/routes/public.collaborate.tsx` | — | — |
| L11 | `/public/profile/$slug` | `src/routes/public.profile.$slug.tsx` | — | — |
| M1 | `/design-system` | `src/routes/design-system.tsx` | — | — |

## Parcours utilisateur cliquables

1. **Organisateur INVITER** : `/` → `/auth/enter` → `/auth/verify` → `/accueil` → FAB → `/evenements/create/intent` (Inviter) → `/evenements/create/gestion` → `/evenements/create/essentiel` → `/evenements/create/participants` → `/evenements/create/publish` → `/evenements/create/publish/success` → `/evenements/gala-invora-2026` (hub) → `preparer` → `mes-acces/distribute` (WhatsApp mock) → retour hub → `jour-j` → `/scanner` → `/scanner/result-valid`
2. **Organisateur VENDRE** : `auth` → `accueil` → FAB → `create/intent` (Vendre) → `create/gestion` → `create/essentiel` → `create/participants` → `create/publish` → `publish/success` → hub → `preparer` → `billets` → `billets/create` → `statistiques` → `/finance/transactions`
3. **Invité** : `/public/claim` → confirmation → `/wallet` → `/wallet/$id` (QR)
4. **Staff scanner** : hub → `jour-j` → `scanner-share` → `/scanner` → `result-valid` ou `result-denied`
5. **Compte et finance** : `/compte` → `/compte/identite` → `/compte` → `/finance` → `/finance/transactions` → `/finance/retraits`
6. **Public partenaire** : `/public/partner` → hub partenaires événement

## États UI couverts
- **loading** : `SkeletonCard` pleine largeur, variantes `LoadingState({ variant: "hub" | "wallet" | "list" })`
- **empty** : `EmptyState` (icône duotone + titre + action)
- **error** : `ErrorState` (icône + message + retry)
- **offline** : `OfflineState`
- **success** : reveal D6 + toasts via `sonner`

## Bibliothèque de composants

Tous dans `src/components/invora/` :
`MobileShell`, `BottomNav`, `ScreenHeader`, `CtaButton`, `GlassPanel`, `SurfaceCard`, `IconWell`, `StatBadge`, `ProgressRing`, `MotherCardPreview`, `EmptyState`, `ErrorState`, `OfflineState`, `LoadingState`, `SkeletonCard`, `EventOsMenuRow`, `HubThreeDoors`, `SmartHubPanel`, `CinematicEventHero`, `TrustActivityStrip`, `CreateStudioShell`, `BottomSheet`, `CoachMark`, `ModuleScreen`, `NavLink`.

## Tokens design

Tous définis dans `src/styles.css` (`:root` + `@theme inline`). Couleurs `oklch`/`hex`, gradients (`--gradient-inviter`, `--gradient-vendre`, `--gradient-gold`, `--gradient-blue`, `--gradient-hero`), ombres (`--shadow-gold`, `--shadow-blue`), rayons (`--radius`, `--radius-lg`, `--radius-pill`), polices (`--font-display`, `--font-sans`).
