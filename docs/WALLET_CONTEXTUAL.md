# WALLET CONTEXTUAL — Phase 5

**Date :** 2025-06-10  
**Fichier :** `apps/mobile/app/(tabs)/wallet/index.tsx`

---

## Sans accès + non organisateur

```
GuidedEmptyState
├─ Aucun accès disponible
├─ Entrer un code → /public/access
└─ Scanner un QR → /public/scanner
```

**Masqué :** recherche, filtres, commissions, historique, sections vides.

---

## Organisateur / partenaire sans accès invité

```
Revenus (WalletOrganizerFinance)
Commissions (si partenaire)
GuidedEmptyState orienté participation
```

Pas de recherche/filtres tant qu'aucun accès.

---

## Avec accès

```
Revenus / Commissions (si applicable)
Mes accès
├─ Recherche
├─ Filtres
└─ SmartWalletCard list
```

**Masqué :** timeline si vide, forecast si pas de données, hero stats à zéro.

---

## Règle

> Ne jamais afficher de carte vide ou KPI à zéro sans guidance.
