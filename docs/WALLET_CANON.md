# WALLET CANON — Phase 4.5

**Date :** 2025-06-10  
**Règle :** Un seul mot « Wallet » = onglet personnel. Tout le reste est explicite.

---

## Architecture canonique

```
Wallet (onglet tab)
├─ Mes accès          → passes, invitations, billets personnels
├─ Revenus            → solde organisateur (WalletOrganizerFinance)
├─ Commissions        → partenaire (WalletPartnerCommissions)
├─ Transactions       → /finance/transactions
└─ Retraits           → /finance/retraits
```

---

## Vocabulaire interdit → remplacement

| Ancien (ambigu) | Canon |
|-----------------|-------|
| Wallet (hub module) | **Revenus** (ops événement) |
| Finance (onglet) | **Revenus / Transactions / Retraits** (sous-sections Wallet) |
| Wallet expérience | **Revenus événement** |
| Commissions (flottant) | **Commissions** (section partenaire dans Wallet) |

---

## Implémentation mobile

| Surface | Label |
|---------|-------|
| Tab `wallet` | Wallet |
| Screen eyebrow | Mes accès |
| `WalletOrganizerFinance` | Revenus · Solde disponible |
| Hub `wallet` route | Revenus · Ops événement |
| `mother-card.ts` hub nav | Revenus |
| `pass-digitaux` CTA | Voir les revenus événement |

---

## Séparation conceptuelle

| Concept | Où | Utilisateur |
|---------|-----|-------------|
| Mes accès | Wallet tab | Participant / invité |
| Revenus globaux | Wallet tab section | Organisateur |
| Revenus événement | Hub → Revenus | Organisateur |
| Commissions partenaire | Wallet tab section | Partenaire |

---

## Stack technique (inchangée)

- Passes : `wallet_access_unified`
- Finance : `finance.service` + stack `/finance/*` (href caché, accès via Wallet)
