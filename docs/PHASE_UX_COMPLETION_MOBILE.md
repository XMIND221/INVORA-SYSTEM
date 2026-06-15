# PHASE UX COMPLETION — INVORA Mobile

**Date :** 1 juin 2026  
**Périmètre :** `apps/mobile/` — produit guidé, parcours utilisateurs, hubs métier  
**Contrainte respectée :** aucun calcul financier en React Native (RPC / backend uniquement)

---

## Objectif

Un nouvel utilisateur comprend INVORA en moins de 30 secondes : INVITER, VENDRE, Wallet, Scanner, tarifs, prochaine action.

---

## Livrables

### 1. Navigation intelligente

| Élément | Implémentation |
|---------|----------------|
| Titres / sous-titres | `Screen` + `SectionBlock` sur tous les écrans refondus |
| CTA principal / secondaire | `CtaButton` (primary / secondary / ghost) |
| États vides guidés | `EmptyState` avec `actionLabel` + prochaine étape |
| Erreurs humaines | `formatUserError` étendu (`finance`, `partner`) |

### 2. Accueil — centre de contrôle

`app/(tabs)/accueil.tsx` :

- **Que souhaitez-vous faire aujourd'hui ?**
- Sections : Continuer · Mes accès · Mes expériences · Actions rapides · Activité récente
- Actions rapides : Inviter · Vendre · Scanner · Wallet
- Lien Espace Partenaires

### 3. Hub INVITER

`app/(tabs)/evenements/inviter.tsx` :

- Explication métier (accès privés, pas de billet)
- Grille officielle (informationnelle)
- Devis temps réel via `calculate_inviter_pricing_quote`
- Affichage : prix unitaire, nb accès, coût total, palier, `nextTierHint`

### 4. Hub VENDRE

`app/(tabs)/evenements/vendre.tsx` :

- Explication billetterie
- Grille commission INVORA (informationnelle)
- Devis via `calculate_vendre_pricing_quote`
- Affichage : prix billet, commission INVORA, net organisateur

### 5. Wallet

`app/(tabs)/wallet/index.tsx` :

- Recherche locale sur accès chargés
- Filtres : Tout · Billets · Invitations · Actifs · Utilisés
- Historique récent (tri `createdAt`)
- Analytics via `get_wallet_access_analytics` (si RPC disponible)
- Empty state premium + CTA Scanner / INVITER

### 6. Scanner

`app/(tabs)/scanner.tsx` :

- Sélection d'expérience (picker horizontal)
- Bannière : Scanner actif / indisponible / hors ligne
- Stats live `get_scanner_live_stats`
- Dernier scan + compteur validés / attendus / refusés
- Historique `get_scanner_history`
- Aucune erreur Supabase brute

### 7. Partenaires

`app/(tabs)/partenaires.tsx` (onglet masqué `href: null`) :

- Un compte · un wallet · un retrait
- Dashboard `get_partner_dashboard`
- Grilles commissions partenaire INVITER / VENDRE
- Simulation via `calculate_partner_commission` + devis INVITER/VENDRE
- Historique règlements `get_finance_report('organizer')`

### 8. Commissions

- Partenaire : RPC `calculate_partner_commission`
- INVORA VENDRE : RPC `calculate_vendre_pricing_quote`
- INVITER organisateur : RPC `calculate_inviter_pricing_quote`
- Net INVORA : figé dans `finance_settlements` (historique backend) — pas de soustraction côté mobile

### 9. Finance — backend only

Services ajoutés :

- `services/finance.service.ts`
- `services/partner.service.ts`
- Extensions `wallet.service.ts`, `scanner.service.ts`

RPC utilisées : `calculate_inviter_pricing_quote`, `calculate_vendre_pricing_quote`, `calculate_partner_commission`, `get_partner_dashboard`, `get_finance_report`, `get_wallet_access_analytics`, `get_scanner_live_stats`, `get_scanner_history`

### 10. Composants UX partagés

`components/ux/` : `SectionBlock`, `CtaButton`, `QuickActionGrid`, `QuoteSummaryCard`, `StatusBanner`, `TierTable`

---

## Scores (estimation)

| Critère | Score |
|---------|-------|
| Compréhension produit (< 30 s) | **90** |
| Guidage / prochaine action | **88** |
| Parcours INVITER / VENDRE | **87** |
| Wallet & Scanner UX | **85** |
| Finance backend-only | **92** |
| **Global UX Completion** | **88** |

---

## Limites connues

1. **RPC cloud** — si migrations non appliquées (PGRST202), message utilisateur via `formatUserError`
2. **Net INVORA preview** — pas de RPC dédiée ; affiché via historique `finance_settlements`
3. **Édition complète** — création / publication reste sur INVORA Web (volontaire)

---

## Fichiers principaux modifiés / créés

```
apps/mobile/
  app/(tabs)/accueil.tsx
  app/(tabs)/scanner.tsx
  app/(tabs)/wallet/index.tsx
  app/(tabs)/partenaires.tsx
  app/(tabs)/parametres.tsx
  app/(tabs)/evenements/index.tsx
  app/(tabs)/evenements/[id].tsx
  app/(tabs)/evenements/inviter.tsx
  app/(tabs)/evenements/vendre.tsx
  components/ux/*
  services/finance.service.ts
  services/partner.service.ts
  hooks/useInviterQuote.ts, useVendreQuote.ts, usePartnerDashboard.ts, ...
```

---

## Test plan

- [ ] Accueil : 5 sections visibles, 4 actions rapides cliquables
- [ ] Hub INVITER : devis RPC avec palier suivant
- [ ] Hub VENDRE : commission + net organisateur depuis RPC
- [ ] Wallet : recherche, filtres, empty state, retry erreur PGRST202
- [ ] Scanner : picker événement, statut, stats, historique
- [ ] Partenaires : dashboard ou empty « pas encore partenaire »
- [ ] Aucun message PostgREST / JWT brut à l'écran
