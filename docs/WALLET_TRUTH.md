# WALLET TRUTH — Phase 0.5

**Règle :** Aucun calcul financier dans React. Tous les montants viennent du backend.

---

## Sources de calcul (backend uniquement)

| Calcul | Source | Migration |
|--------|--------|-----------|
| Solde organisateur | RPC `get_organizer_balance_summary` | 009/030 |
| Dashboard finance event | RPC `get_organizer_finance_dashboard` | 030 |
| Quote inviter | RPC `calculate_inviter_pricing_quote` | 009 |
| Quote vendre | RPC `calculate_vendre_pricing_quote` | 009 |
| Commission INVORA | RPC `calculate_invora_commission` | 003 |
| Commission partenaire | RPC `calculate_partner_commission` | 004 |
| Analytics vendre hub | RPC `get_vendre_ticketing_analytics` | 003 |
| Ledger | RPC `get_financial_ledger` | 020 |
| Retraits | RPC `create_organizer_payout_request` | 009 |

---

## Edge Functions

| Function | Rôle |
|----------|------|
| `calculate-finance-quote` | Proxy RPC quotes |
| `calculate-partner-commission` | Proxy RPC commission |
| `calculate-pricing` | `calculate_invora_commission` |
| `process-ticket-purchase` | Checkout vendre |

---

## Client — autorisé vs interdit

| Autorisé | Interdit |
|----------|----------|
| `formatFcfa(amount)` | `price * 0.15` |
| Affichage champs RPC | `fixtureInviterQuote` (supprimé Web 0.5) |
| `Math.round` pour % affichage usage | Recalcul commission locale |
| Mapping snake_case → camelCase | `MOCK_ORGANIZER_BALANCE` (supprimé) |

---

## Audit Mobile

| Fichier | Calcul local ? |
|---------|----------------|
| `finance.service.ts` | ❌ RPC only, throw on error |
| `experience-hub.service.ts` | ⚠️ `usageRate = used/sent * 100` (affichage %) |
| `wallet/index.tsx` | ❌ Affichage RPC |
| `evenements/[id]/wallet.tsx` | ❌ Affichage hub.finance |

---

## Audit Web (post Phase 0.5)

| Fichier | Avant | Après |
|---------|-------|-------|
| `finance.service.ts` | Mocks + store fallback | RPC strict |
| `OrganizerFinancePage.tsx` | Store mock ledger | RPC `get_financial_ledger` |
| `VendrePricingQuoteCard.tsx` | Via financeService | RPC quote |

---

## Verdict

**✅ ALIGNÉ** — Calculs financiers = RPC / Edge / Backend uniquement.
