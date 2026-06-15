# Performance — Audit Phase 0

> Analyse statique — pas de profiling runtime exécuté.

## React Query — requêtes dupliquées

| Issue | Clés | Fichiers | Impact | Priorité |
|-------|------|----------|--------|----------|
| Partner summary ×2 | `event-partner-summary` | `useExperienceHub` + `partenaires.tsx` inline | 2× fetch même event | **P1** |
| Partner dashboard mort | `partner-dashboard` | `usePartnerDashboard` (unused) + `usePartnerFinance` | confusion cache | **P0** delete hook |
| Pricing fragmenté | `inviter-quote`, `create-inviter-quote`, `mother-card-quote` | hooks + participants + publish | cache miss, 3 refetch | **P2** |
| Hub mega-fetch | 7 queries parallèles | `useExperienceHub` | lourd sur index | **P1** alléger index |
| Organizer events | `organizer-events` | accueil + evenements + scanner + kpis | OK (cache partagé) | — |

## `useExperienceHub` — charge

Queries activées simultanément sur hub index :

1. `organizer-event`
2. `event-finance-summary`
3. `event-partner-summary`
4. `event-inviter-summary` | `event-vendre-summary`
5. `event-scanner-summary` (refetch 30s)
6. `event-activity-feed`
7. `event-team-summary`

**Correction proposée :** index = hero + 4 KPI ; sections lazy-load via routes dédiées (déjà partiellement fait).

## Hooks inutiles (bundle + maintenance)

| Hook | Impact bundle | Action |
|------|---------------|--------|
| `usePublishExperience` | faible | DELETE |
| `usePartnerDashboard` | faible | DELETE |
| `useVendreQuote` | faible | DELETE |
| `useInviterQuote` | faible | DELETE |
| `useWalletAnalytics` | faible | DELETE |

## Re-renders potentiels

| Zone | Risque | Note |
|------|--------|------|
| `ExperienceCreateContext` | draft change → tout wizard | acceptable (scope create) |
| `RoleContext` | navigation merge | stable après boot |
| `LiveSupportRender` | identity recalc per render | memo possible Phase 2 |
| `wallet/index` FlatList | listHeader lourd (finance cards) | OK avec memo sections |

## Scanner polling

- `event-scanner-summary` : `refetchInterval: 30_000` — OK terrain
- `scanner-staff-dashboard` : `refetchInterval: 15_000` — OK

## Offline wallet

- `useWalletWithOfflineFallback` — bon pattern ✅
- Pas de duplicate fetch offline/online identifié

## Web (`src`)

- Non audité runtime Phase 0
- `tsc -b` + `vite build` : **PASS**

## Synthèse priorités

| Priorité | Action | Effort |
|----------|--------|--------|
| P0 | Supprimer hooks morts | S |
| P1 | Dédupliquer partner query hub/partenaires | S |
| P1 | Alléger `evenements/[id]/index` | M |
| P2 | Unifier pricing query keys | S |
| P2 | `React.memo` sur `LiveSupportRender` | S |
