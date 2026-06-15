# WALLET REPOSITIONING — Phase 8.9

**Date** : 11 juin 2026  
**Principe** : Wallet = conséquence de l'événement · pas produit principal.

---

## Changements

| Avant | Après 8.9 |
|-------|-----------|
| Tab « Wallet » | Tab **« Accès »** |
| Finance en tête | **Mother Cards** en tête (strips → Hub) |
| « Mes revenus » | **« Revenus · vos Mother Cards »** |

---

## Ordre Wallet organisateur

1. **Vos Mother Cards** — strips cliquables → Hub (`openMotherCardHub`)
2. **Revenus · vos Mother Cards** — `WalletOrganizerFinance`
3. **Mes accès** — passes invité / staff

---

## Monétisation depuis l'événement

Revenus · commissions · retraits restent accessibles via :
- Hub → module Revenus (`evenements/[id]/wallet`)
- Wallet → section finance (secondaire)

Finance tab reste masqué — accès depuis le contexte Mother Card.

---

## Verdict Phase 8.9

**PASS** — Wallet subordonné aux Mother Cards · Hub comme centre monétisation.
