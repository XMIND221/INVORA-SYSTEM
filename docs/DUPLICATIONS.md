# INVORA — Rapport duplications (Phase 0)

> Pour chaque duplication : **source de vérité**, élément à supprimer, impact.

## 1. Actions hub événement

| | `lib/event-hub-action.ts` | `lib/event-next-action.ts` |
|--|---------------------------|----------------------------|
| **Consommé par** | `evenements/[id]/index.tsx` | `ExperienceRowCard.tsx` |
| **Retour** | `{ label, kind: HubActionKind }` | `string` |
| **Logique** | status + universe + metrics | même branchement, labels différents |

**Source de vérité cible :** `event-hub-action.ts` (structuré).  
**À supprimer :** `event-next-action.ts` après fusion.  
**Impact :** 2 fichiers, 2 écrans. Risque faible.

---

## 2. Publication expérience

| | `useCreateMotherCard` | `usePublishExperience` | `useExperienceHub.publish` |
|--|----------------------|------------------------|----------------------------|
| **Chemin** | wizard → full provision | même service, hook mort | hub brouillon → RPC seul |
| **Service** | `mother-card.service` | `experience-publish` | `rpcPublishExperience` |

**Source de vérité :** `useCreateMotherCard` + wizard.  
**À supprimer :** `usePublishExperience`, mutation `publish` du hub (ou unifier message).  
**Impact :** UX brouillon confuse — utilisateur peut « activer » deux fois.

---

## 3. Finance vs Wallet

| Surface | Finance `/(tabs)/finance/*` | Wallet `/(tabs)/wallet` |
|---------|----------------------------|-------------------------|
| **Onglet** | Masqué | Canonique |
| **Organisateur** | `finance/index` dashboard complet | `WalletOrganizerFinance` résumé |
| **Partenaire** | `finance/partenaire` | `WalletPartnerCommissions` |
| **Hooks** | `useOrganizerFinanceDashboard` | **mêmes hooks** |
| **Liens** | `compte`, hub billets, transactions | tab bar |

**Source de vérité cible :** Wallet (Phase 5).  
**À supprimer :** stack finance UI (garder RPC).  
**Impact :** ~6 écrans, liens dans `compte`, hub, billets.

---

## 4. Navigation hub

| | `ExperienceDashboardNav` | `MotherCardHubNav` |
|--|--------------------------|-------------------|
| **Sections** | 11 items legacy (guests, finance route) | 9 items OS canon |
| **Usage** | 0 imports | 9 écrans hub |

**Source de vérité :** `MotherCardHubNav` + `MOTHER_CARD_HUB_SECTIONS`.  
**À supprimer :** `ExperienceDashboardNav.tsx`.  
**Impact :** aucun runtime.

---

## 5. Cartes expérience / wallet

| | Ancien | Actuel |
|--|--------|--------|
| Liste expériences | `ExperienceCardPremium` | `ExperienceRowCard` |
| Wallet | `WalletCardPremium` / `AccessCard` | `SmartWalletCard` |
| Catégories | `CompactCategoryCard` | `PremiumCategoryCard` |

**Source de vérité :** composants « Smart* » / « Premium* » / `ExperienceRowCard`.  
**À supprimer :** 5 fichiers deprecated.  
**Impact :** bundle size −~15 Ko.

---

## 6. Partner dashboard hooks

| | `usePartnerFinanceDashboard` | `usePartnerDashboard` |
|--|------------------------------|----------------------|
| **Query key** | `partner-dashboard` | `partner-dashboard` (identique!) |
| **Usage** | wallet, finance, accueil | 0 |

**Source de vérité :** `usePartnerFinanceDashboard`.  
**À supprimer :** `usePartnerDashboard.ts`.  
**Impact :** aucun.

---

## 7. Quotes pricing (création)

| Clé React Query | Fichier |
|-----------------|---------|
| `inviter-quote` | `useInviterQuote` (mort) |
| `create-inviter-quote` | `participants.tsx` |
| `mother-card-quote` | `publish.tsx` |

**Source de vérité cible :** une clé `pricing-quote` + hook unique.  
**Impact :** cache fragmenté, refetch inutiles.

---

## 8. Hub KPI dupliqués

| Écran | Données dupliquées |
|-------|-------------------|
| `evenements/[id]/index` | KPI, finance, scanner, partners |
| `evenements/[id]/statistiques` | même `useExperienceHub` |
| `evenements/[id]/wallet` | même hub + finance snippet |

**Source de vérité cible :** index allégé + écrans section dédiés.  
**Impact :** 3× requêtes identiques si navigation rapide (React Query cache partiel).

---

## 9. Public access

| | `public-access.service` | `digital-pass.service` |
|--|-------------------------|------------------------|
| **Usage** | 0 runtime | `public/access`, `ticket`, `pass` |

**Source de vérité :** `digital-pass.service`.  
**À supprimer :** `public-access.service.ts`.  
**Impact :** `PublicPassView` orphelin lié.

---

## Synthèse

| Duplication | Priorité Phase 1 | Effort |
|-------------|------------------|--------|
| event-hub-action / event-next-action | P0 | S |
| usePublishExperience + hub publish | P0 | M |
| Finance / Wallet UI | P1 | L |
| ExperienceDashboardNav | P0 | S |
| Cartes legacy | P0 | S |
| Partner hooks | P0 | S |
| Pricing query keys | P2 | S |
| Hub KPI screens | P1 | M |
| public-access service | P1 | S |

**Total duplications critiques identifiées : 9**
