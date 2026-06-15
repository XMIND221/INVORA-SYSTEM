# PHASE 22 — Finance Engine & Commissions

**Date :** 1 juin 2026  
**Périmètre :** Moteur financier Supabase + dashboards mobile `apps/mobile/app/(tabs)/finance/`

---

## Objectif

Moteur financier officiel INVORA : transactions traçables, auditables, historisées. **Aucun calcul critique dans React Native** — tout passe par RPC Supabase / base de données.

---

## Backend (migration 020)

Fichier : `supabase/migrations/20250601000020_finance_engine_phase22.sql`

### Tables

| Table | Rôle |
|-------|------|
| `pricing_versions` | Grilles INVITER / VENDRE versionnées |
| `commission_versions` | Grilles commissions partenaire versionnées |
| `financial_ledger` | Comptabilité événementielle immuable |

### RPC clés

| RPC | Usage |
|-----|-------|
| `calculate_vendre_commission_breakdown` | INVORA brut, partenaire, INVORA net, net organisateur |
| `calculate_ticket_commission` | Alias spec Phase 22 |
| `freeze_finance_settlement` | Figement répartition + ledger + partenaire auto |
| `confirm_payment_attempt` | Normalise INVITER (commission = brut, net orga = 0) |
| `get_organizer_finance_dashboard` | KPIs agrégés organisateur |
| `list_organizer_payout_requests` | Historique retraits organisateur |
| `get_financial_ledger` | Ledger paginé (organizer / partner) |
| `append_financial_ledger` | Écriture ledger (service_role) |

### Règles métier

- **INVITER** : organisateur paie INVORA → `organizer_net_fcfa = 0`, `invora_commission_fcfa = gross`
- **VENDRE** : commission figée à l'achat, partenaire prélevé sur marge INVORA uniquement
- Commissions partenaire : attribution auto si `campaign_code` dans metadata paiement
- Ledger : trigger `deny_financial_ledger_mutation` — pas de UPDATE/DELETE
- Retraits : statuts `pending`, `approved`, `paid`, `rejected`, `cancelled`

```bash
npx supabase db push
```

---

## Mobile

### Navigation

- Onglet interne `finance` (`href: null`) — comme Wallet
- Compte → **Revenus & retraits** → `/(tabs)/finance`
- Compte → **Partenaire** → `/(tabs)/finance/partenaire`
- Hub expérience → **Tableau finance complet**

### Écrans

| Route | Contenu |
|-------|---------|
| `finance/index.tsx` | Dashboard organisateur + aperçu partenaire |
| `finance/retraits.tsx` | Demande + historique retraits organisateur |
| `finance/transactions.tsx` | Settlements via `get_finance_report` |
| `finance/partenaire.tsx` | Wallet partenaire, commissions, retraits |

### Services

| Fichier | RPC |
|---------|-----|
| `finance.service.ts` | dashboard, report, balance, payouts, ledger |
| `finance-withdrawal.service.ts` | retraits partenaire |
| `partner.service.ts` | `get_partner_dashboard` (étendu) |

### Hooks

- `useOrganizerFinance.ts` — dashboard, report, payouts, ledger, create payout
- `usePartnerFinance.ts` — dashboard, report, withdrawals, create withdrawal

### Erreurs utilisateur

- Chargement : `formatUserError(..., 'finance')`
- Opérations (retrait) : `formatFinanceOperationError()` → *« Impossible de traiter cette opération financière. Réessayez ultérieurement. »*

---

## Edge Functions existantes

| Function | Statut |
|----------|--------|
| `calculate-finance-quote` | Devis INVITER/VENDRE |
| `calculate-partner-commission` | Commission partenaire |
| `payment-webhook-processor` | Confirmation paiement → settlement |

---

## Non modifié (contraintes phases précédentes)

- Navigation 4 onglets principaux
- Wallet invité (passes)
- Scanner production
- Design system

---

## Checklist exploitation

- [ ] `npx supabase db push` sur cloud
- [ ] Tester vente billet → settlement VENDRE + crédit organisateur
- [ ] Tester achat accès INVITER → commission INVORA, pas de crédit organisateur
- [ ] Tester retrait organisateur / partenaire (demande `pending`)
- [ ] Vérifier ledger immuable après paiement validé
