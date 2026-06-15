# REMOVAL REPORT — UI Integration Event OS

> Date : 2026-06-11  
> Scope : remplacement UI tabs principaux + canonisation Event OS

## Fichiers remplacés (contenu écrasé)

| Fichier | Raison | Impact |
|---------|--------|--------|
| `app/(tabs)/accueil.tsx` | Nouveau layout Event OS (hero, alertes réelles, accès récents) | Accueil = expérience package, données Supabase |
| `app/(tabs)/evenements/index.tsx` | Liste Mother Cards Event OS | Filtres/tri conservés, nouvelle carte |
| `app/(tabs)/wallet/index.tsx` | Centre Accès Event OS | Wallet service inchangé, UI tabs Invitations/Billets/Pass |
| `app/(tabs)/compte/index.tsx` | Compte Event OS (identité + passeport réel) | Menu routes conservées |
| `components/BottomNav.tsx` | Tab bar Event OS + FAB création central | Navigation 4 tabs + create |
| `src/mobile-design/colors.ts` | Tokens Event OS (accent, surfaces, gold) | Thème global mobile mis à jour |

## Composants LEGACY — plus utilisés par tabs principaux

| Fichier | Raison | Impact | Action |
|---------|--------|--------|--------|
| `components/home/HomeMotherCardOnboarding.tsx` | Remplacé par `EventOsEmptyHero` | Accueil vide | **Conservé** — ORPHAN potentiel, suppression future |
| `components/mother-card/MotherCardPremiumCard.tsx` | Remplacé par `EventOsMotherCardItem` sur tabs | Plus importé accueil/liste | **Conservé** — peut servir sous-écrans |
| `components/mother-card/MotherCardStrip.tsx` | Remplacé carte identité compte | Compte index | **Conservé** — wallet/compte sous-pages |
| `components/states/PremiumEmptyState.tsx` | Empty wallet remplacé | wallet index | **Conservé** — autres écrans |
| `components/Screen.tsx` + `PageHeader.tsx` | Remplacé par `EventOsScreen` sur tabs | Sous-écrans hub/auth encore actifs | **Conservé** — migration progressive |

## Package web — non intégré (DEAD côté mobile)

| Fichier / dossier | Raison | Impact |
|-------------------|--------|--------|
| `_ui-package/event-os-main/src/lib/mock/invora.ts` | Données fictives web | Aucun — jamais importé RN |
| `_ui-package/event-os-main/src/components/ui/*` | shadcn DOM | Non portable — composants RN créés dans `event-os-ui/` |
| `_ui-package/event-os-main/src/routes/*` | TanStack Router web | Référence UX uniquement |

## Nouveaux fichiers CANONICAL

| Fichier | Rôle |
|---------|------|
| `components/event-os-ui/*` | Shell RN Event OS |
| `lib/event-os-hub-sections.ts` | Mapping 13 sections Hub |

## Mocks retirés des écrans tabs

- Accueil : plus de chiffres hardcodés (revenus/scans depuis `OrganizerEventListItem.metrics`)
- Mother Cards list : stats depuis `event_metrics` via mapper
- Accès : `list_user_wallet_accesses` RPC — empty state si 0
- Compte : passeport depuis `useUniversalProfile.passport` — pas de « 42 événements » fictifs
- Historique accès : `useWalletHistory` (réel) au lieu de strings hardcodées web

## Risques résiduels

1. **Sous-écrans Hub** (`invitations`, `billets`, etc.) — UI legacy `Screen` + composants hub existants (backend OK, skin pas encore Event OS partout)
2. **Landing publique** `VisualProof.tsx` — mockups marketing (hors tabs, acceptable)
3. **MotherCardPremiumCard** — encore référencé possiblement ailleurs (grep avant suppression)

## Prochaine passe recommandée

- Migrer sous-écrans Hub vers `EventOsScreen` + section nav persistante
- Supprimer composants ORPHAN confirmés par grep
- Retirer `_ui-package/` du workspace après validation produit
