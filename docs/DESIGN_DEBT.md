# Design System — Dette visuelle (Phase 0)

> Charte chrome : voir [DESIGN_CHARTER.md](./DESIGN_CHARTER.md) (Braise SSOT).

## Source de vérité tokens

| Chemin | Rôle |
|--------|------|
| `apps/mobile/src/mobile-design/` | **Canon** (colors, spacing, radius, shadows, fonts, typography, animation) |
| `apps/mobile/constants/theme.ts` | Réexport `@/src/mobile-design` |
| `apps/mobile/lib/venue-vitrine-theme.ts` | Alias Braise pour établissement (plus de 2ᵉ marque) |
| `apps/mobile/design/` | Shim @deprecated — 0 imports composants |

## Adoption

- ~200 fichiers importent `@/constants/theme` ✅
- Composants UX canon : `CtaButton`, `SectionBlock`, `Screen`, `PageHeader`, états `components/states/*`

## Couleurs hardcodées (hors palettes données)

> Fichiers palette autorisés : `creative-variants.ts`, `design-graphic-systems.ts`, `wallet-premium.ts`

| Fichier | Ligne(s) | Valeur | Token recommandé |
|---------|----------|--------|------------------|
| `create/LiveSupportRender.tsx` | 39, 112, 479, 494, 668 | `#D4AF37`, `#000`, `#FFF`, `#888` | `colors.foreground`, `colors.mutedForeground`, `colors.card` |
| `team/TeamAnnouncementsPanel.tsx` | 77, 90 | `#888`, `#999` | `colors.mutedForeground` |
| `team/TeamMemberList.tsx` | 96 | `#888` | `colors.mutedForeground` |
| `team/TeamInvitePanel.tsx` | 131, 177 | `#888`, `#fff` | theme |
| `team/TeamOrgChart.tsx` | 31 | `#888` | theme |
| `team/TeamCommandDashboard.tsx` | 28 | `#888` | theme |
| `team/StaffTeamMission.tsx` | 139, 158 | `#888`, `#fff` | theme |
| `wallet/SmartWalletCard.tsx` | 71, 154 | `#fff`, `#080808` | `colors.foreground`, `colors.background` |
| `wallet/SmartWalletHero.tsx` | 13 | gradient hex | `colors` tokens |
| `wallet/EventCountdown.tsx` | 38 | `#16a34a` | semantic `colors.success` (à ajouter) |
| `scanner/ScannerSharePanel.tsx` | 186 | `#fff` QR wrap | `colors.card` |
| `public/DigitalPassCard.tsx` | 80, 130 | gradients | theme |
| `public/PublicScannerField.tsx` | 109 | `#fff` spinner | `colors.foreground` |
| `public/landing/VisualProof.tsx` | 41 | `#1a1a1a` | `colors.background` |
| `ScannerFullScreenResult.tsx` | 29 | status colors | semantic tokens |
| `evenements/[id]/scanner-share.tsx` | 70 | `#888` | `colors.mutedForeground` |
| `creative/VariantCard.tsx` | 7, 12 | fallback palette | OK (fallback) |
| `WalletCardPremium.tsx` | 52 | orphan | DELETE Phase 1 |
| `ExperienceCardPremium.tsx` | 42 | orphan | DELETE Phase 1 |

**Total échantillons : 30+** — pattern dominant : `#888`/`#999` dans module équipe.

## Radius / spacing hardcodés

| Fichier | Issue |
|---------|-------|
| `LiveSupportRender.tsx` | `borderRadius: 4`, `12`, `16`, `20`, `32` inline |
| `team/*` | padding/margin magic numbers |
| `SmartWalletCard` | `borderRadius: 14` |

**Recommandation :** utiliser `radius.sm|md|lg|pill` exclusivement.

## Ombres

- `shadows.nav` utilisé dans `BottomNav` ✅
- Peu d'écrans utilisent `shadows.card` — incohérence légère

## Composants legacy design

| Composant | Statut |
|-----------|--------|
| `WalletCardPremium` | ORPHAN |
| `ExperienceCardPremium` | ORPHAN |
| `CompactCategoryCard` | ORPHAN |
| `TierTable`, `StatusBanner`, `QuickActionGrid` | ORPHAN |

## Score design Phase 0

| Critère | Score |
|---------|-------|
| Tokens centralisés | 85% |
| Adoption theme | 75% |
| Zéro hardcode | 40% |
| Cohérence premium | 60% |

## Plan Phase 1 (design only)

1. Remplacer `#888`/`#999` → `colors.mutedForeground` (batch team/)
2. Ajouter `colors.success`, `colors.warning`, `colors.error` sémantiques
3. Supprimer composants orphan
4. Audit 5 écrans clés : Accueil, Expériences, Hub, Wallet, Create variant
