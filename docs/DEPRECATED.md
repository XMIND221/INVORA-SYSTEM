# INVORA — Registre @deprecated (Phase 0)

> **Règle Phase 0 :** marquer, documenter, ne pas supprimer. Suppression planifiée **Phase 1**.

## Composants

| Fichier | Remplacé par | Imports externes | Action Phase 1 |
|---------|--------------|------------------|----------------|
| `components/experience-hub/ExperienceDashboardNav.tsx` | `MotherCardHubNav` | 0 | DELETE |
| `components/create/CompactCategoryCard.tsx` | `PremiumCategoryCard` | 0 | DELETE |
| `components/ExperienceCardPremium.tsx` | `ExperienceRowCard` | 0 (via EventCard) | DELETE |
| `components/EventCard.tsx` | `ExperienceRowCard` | 0 | DELETE |
| `components/WalletCardPremium.tsx` | `SmartWalletCard` | 0 (via AccessCard) | DELETE |
| `components/AccessCard.tsx` | `SmartWalletCard` | 0 | DELETE |
| `components/create/CategoryGridCard.tsx` | `PremiumCategoryCard` | 0 | DELETE |
| `components/create/PremiumVariantCard.tsx` | `StyleVariantPicker` | 0 | DELETE |
| `components/creative/SupportPreviewCard.tsx` | `KitAssetRow` / studio | 0 | DELETE |
| `components/public/PublicHero.tsx` | `CinematicHero` | 0 | DELETE |
| `components/public/PublicHowItWorks.tsx` | `PremiumHowItWorks` | 0 | DELETE |
| `components/public/PublicSocialProof.tsx` | — | 0 | DELETE ou WIRE |
| `components/public/PublicActionGrid.tsx` | — | 0 | DELETE ou WIRE |
| `components/public/PublicQuickLookup.tsx` | `PublicCodeLookup` | 0 | DELETE |
| `components/public/PublicPassView.tsx` | `GuestPassExperience` | 0 | DELETE |
| `components/wallet/WalletDashboard.tsx` | `lib/wallet-engine` | 0 | DELETE |
| `components/ux/TierTable.tsx` | — | 0 | DELETE |
| `components/ux/StatusBanner.tsx` | — | 0 | DELETE |
| `components/ux/QuickActionGrid.tsx` | `QuickActionRow` | 0 | DELETE |
| `components/ScannerResult.tsx` | `ScannerFullScreenResult` | 0 | DELETE |
| `components/ScannerResultSheet.tsx` | `ScannerFullScreenResult` | 0 | DELETE |

## Hooks

| Fichier | Remplacé par | Action Phase 1 |
|---------|--------------|----------------|
| `hooks/usePublishExperience.ts` | `useCreateMotherCard` | DELETE |
| `hooks/usePartnerDashboard.ts` | `usePartnerFinanceDashboard` | DELETE |
| `hooks/useInviterQuote.ts` | inline `useQuery` dans `participants.tsx` | DELETE ou UNIFY |
| `hooks/useVendreQuote.ts` | — | DELETE |
| `hooks/useWalletAnalytics.ts` | — | DELETE |

## Services

| Fichier | Remplacé par | Action Phase 1 |
|---------|--------------|----------------|
| `services/public-access.service.ts` | `digital-pass.service` | DELETE |

## Routes (redirect legacy)

| Route | Cible | Action Phase 1 |
|-------|-------|----------------|
| `create/access.tsx` | `participants` | REMOVE from Stack |
| `create/config.tsx` | `access` → chain | REMOVE |
| `create/recap.tsx` | `publish` | REMOVE |
| `create/index.tsx` | `category` | KEEP redirect |
| `auth/login.tsx` | `auth/enter` | REMOVE |
| `auth/register.tsx` | `auth/enter` | REMOVE |
| `(tabs)/parametres.tsx` | `compte` | REMOVE |
| `(tabs)/partenaires.tsx` | `evenements` | REMOVE |
| `evenements/inviter.tsx` | `evenements` | REMOVE |
| `evenements/vendre.tsx` | `evenements` | REMOVE |

## API / lib

| Symbole | Fichier | Note |
|---------|---------|------|
| `visualDnaForVariant` | `lib/variant-visual-dna.ts` | @deprecated → `resolveDesignIdentity` |
| `isFinanceTabVisible` | `lib/navigation-engine.ts` | Toujours `false` — garder jusqu'à suppression routes finance |

## Comptage

| Catégorie | Marqué @deprecated Phase 0 | Orphelin non encore tagué |
|-----------|---------------------------|---------------------------|
| Composants | 7 critiques + 14 orphelins listés | 0 restant hors liste |
| Hooks | 5 | 0 |
| Services | 1 | 0 |
| Routes | 10 redirect | 0 |
