# PHASE 19 — Hub Expérience Complet (Mobile)

**Date :** 1 juin 2026  
**Périmètre :** `apps/mobile/app/(tabs)/evenements/[id]/` — centre de contrôle par expérience

---

## Objectif

Après création/publication (Phase 18), chaque expérience devient un **hub opérationnel unique** : KPIs, prochaine action, univers INVITER/VENDRE, scanner, partenaires, finance et activité — sans navigation superflue.

---

## Écran principal

**Route :** `/(tabs)/evenements/[id]`

### Header
- Couverture, nom, type (INVITER / VENDRE)
- Statut (Brouillon, Publié, En cours, Terminé, Archivé)
- Date, lieu

### Sections (1 scroll, ≤ 2 scrolls pour une action)

| # | Section | Données |
|---|---------|---------|
| 1 | Tableau de bord | Participants, invitations, billets, scans, partenaires, revenus |
| 2 | Prochaine action | CTA intelligent (publier, accès, scanner, ventes…) |
| 3 | INVITER | Total / utilisés / restants / taux + actions wallet |
| 4 | VENDRE | Ventes, encaissement, commission, net + actions |
| 5 | Scanner | Stats live + **Ouvrir Scanner** |
| 6 | Partenaires | Commissions événement + lien détail |
| 7 | Finance | Revenus, commissions, solde, retraits (RPC) |
| 8 | Activité | Timeline finance + scans + cycle de vie |

Chaque module : `LoadingState`, `ErrorState`, `OfflineState`, `EmptyState`.

---

## Services

| Fichier | RPC / tables |
|---------|----------------|
| `experience-hub.service.ts` | `get_vendre_ticketing_analytics`, `event_metrics`, `get_scanner_live_stats`, `get_scanner_history`, `scans` |
| `experience-finance.service.ts` | `get_finance_report`, `get_organizer_balance_summary` |
| `experience-partner.service.ts` | `get_finance_report` (commissions), `list_partner_media_kit` |
| `experience-activity.service.ts` | `get_finance_report`, `get_scanner_history`, `events` |

**Hook :** `useExperienceHub(eventId)` — React Query, invalidation après publication.

---

## Navigation actions

| Action | Destination |
|--------|-------------|
| Publier | `publish_experience` RPC |
| Scanner | `/(tabs)/scanner` |
| Accès / ventes / wallet | `/(tabs)/wallet` |
| Partenaires détail | `/(tabs)/evenements/[id]/partenaires` |

Scanner, Wallet, Compte et navigation 4 onglets **non modifiés**.

---

## Composants

- `components/experience-hub/HubKpiGrid.tsx`
- `components/experience-hub/HubStatPair.tsx`
- `components/experience-hub/HubModuleShell.tsx`
- Réutilise : `SectionBlock`, `CtaButton`, états UX existants

---

## Fichiers modifiés

- `evenements/[id]/index.tsx` — hub complet
- `evenements/[id]/partenaires.tsx` — données scoped événement
- `lib/organizer-event-mapper.ts` — métriques INVITER étendues
- `lib/event-hub-action.ts`, `lib/format-event-status.ts`

---

## Test

1. Publier une expérience (Phase 18) → hub s'ouvre
2. Vérifier KPIs et section univers (INVITER ou VENDRE)
3. **Prochaine action** → scanner ou wallet selon contexte
4. Finance et activité alimentées après ventes/scans réels
5. Partenaires → commissions depuis `finance_settlements`

```bash
cd apps/mobile
npx expo start
```

**Prérequis cloud :** RPCs Phase 17/18 déployés (`npx supabase db push`).
