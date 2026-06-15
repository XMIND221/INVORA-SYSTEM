# INVORA — Carte des dépendances (Phase 0)

## Mobile — couches

```
app/ (Expo Router screens)
  ↓
components/ + contexts/
  ↓
hooks/
  ↓
services/
  ↓
lib/ (navigation, mother-card, design-identity, wallet-engine…)
  ↓
types/ + @invora-types (alias → src/types)
  ↓
lib/supabase.ts → Supabase Cloud RPC
```

## Écrans → hooks principaux

| Écran | Hooks | Services |
|-------|-------|----------|
| `accueil` | `useDashboardKpis`, `useOrganizerEvents`, `useCreateExperience`, `useInvoraSpaces` | — |
| `evenements/index` | `useOrganizerEvents`, `useCreateExperience` | `events.service` |
| `evenements/create/*` | `useExperienceCreate` (context), `useCreateMotherCard`, `useSmartLocation` | `experience-publish`, `mother-card`, `location` |
| `evenements/[id]/index` | `useExperienceHub` | 8 services hub |
| `evenements/[id]/studio` | `useCreativeStudio` | `creative.service` |
| `evenements/[id]/equipe` | inline queries | `event-team.service` |
| `wallet/index` | `useWalletWithOfflineFallback`, `useWalletSearch`, `useUserCapabilities` | `wallet.service`, `wallet-activity` |
| `finance/*` | `useOrganizerFinance*`, `usePartnerFinance*` | `finance.service` |
| `scanner` | `useScannerSession`, `useScannerOfflineSync`, `useScannerStats` | `scanner.service` |
| `compte` | `useUserCapabilities`, `useInvoraSpaces` | `profile.service` |
| `public/*` | inline | `digital-pass.service`, `guest-access` |

## Mother Card — chaîne de dépendance

```
CreateMotherCardScreen (publish.tsx)
  → useCreateMotherCard
    → mother-card.service.createMotherCard
      → experience-publish.publishExperienceFromMobile
        → experience.service.rpcCreateExperience (create_experience)
        → experience.service.rpcPublishExperience (publish_experience)
        → cover-upload.service (optionnel)
```

**Parallèle legacy (à supprimer Phase 1) :**

```
useExperienceHub.publish
  → rpcPublishExperience seul (brouillon → publié, sans wizard)
```

## Design engine — dépendance

```
StyleVariantPicker / LiveSupportRender
  → resolveDesignIdentity (design-identity-engine)
    → GRAPHIC_SYSTEMS (design-graphic-systems)
    → SUB_STYLES (design-substyles)
    → compositionFor (support-compositions)
    → creative-variants (palette catégorie)
```

## Web (`src`) — dépendances critiques

```
pages/lovable/*
  → src/services/events.service.ts (create_experience 9-param ⚠️)
  → src/features/engines/design-supports.engine.ts
  → src/types/design.ts
```

**Écart mobile/web :** mobile utilise RPC 16-param (migration 034) ; web encore 9-param.

## Shared types

| Type | Chemin | Consommé par |
|------|--------|--------------|
| `InvoraAccess` | `src/types/access.ts` | mobile wallet |
| `InvoraDesignIdentity` | `src/types/design.ts` | web engine |
| `OrganizerEventRecord` | `src/types/organizer-event.ts` | mobile events |
| `database.generated.ts` | `src/types/` | web |

## Contextes globaux

| Context | Fournit |
|---------|---------|
| `AuthContext` | session, profile |
| `RoleContext` | navigation, permissions, `mergeNavigationForRoles` |
| `ExperienceCreateContext` | draft wizard 8 étapes |

## Supabase — dépendance RPC par domaine

| Domaine | RPC clés | Migration |
|---------|----------|-----------|
| Events | `create_experience`, `publish_experience`, `get_event_by_slug_or_id` | 011, 034 |
| Creative | `creative_templates`, variants | 033 |
| Wallet | `wallet_access_unified` (vue) | 006, 012, 026 |
| Finance | `get_organizer_finance_dashboard` | 020, 030 |
| Scanner | `validate_access_scan`, `sync_scanner_offline_batch` | 005, 014 |
| Partner | `get_partner_finance_dashboard` | 013 |
| Permissions | `get_user_navigation`, `log_security_event` | 021 |
