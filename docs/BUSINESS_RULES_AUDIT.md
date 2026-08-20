# PHASE 8.98 — BUSINESS RULES AUDIT

**Date** : 11 juin 2026  
**Mission** : Vérifier que toutes les règles métier INVORA sont respectées — aucune approximation, aucun mélange INVITER / VENDRE.  
**Périmètre** : Mobile Expo (`apps/mobile/`) + RPC Supabase (source de vérité finance).  
**Référence UI** : Event OS intégré (`event-os-main.zip` → `components/eventos/`).

---

## Verdict global

### **FAIL**

Les moteurs financiers backend et la séparation création INVITER/VENDRE (écran `universe`) sont solides. En revanche, **les règles catégories, l’affichage tarifaire INVITER et la surface UI ne respectent pas encore la séparation totale exigée**. PASS réservé après correction des écarts P0 listés en fin de document.

| Règle | Verdict |
|-------|---------|
| R1 — Univers INVITER | **PARTIAL** |
| R2 — Univers VENDRE | **PARTIAL** |
| R3 — Commission INVORA | **PASS** (backend) / **PARTIAL** (UI création) |
| R4 — Partenaires | **PASS** |
| R5 — Finance backend-only | **PARTIAL** |
| R6 — Audit création | **PARTIAL** |
| R7 — Validation écrans | **FAIL** |

---

## Réponses aux 7 questions

| # | Question | Verdict | Réponse courte |
|---|----------|---------|----------------|
| 1 | Quelles catégories sont affichées dans INVITER ? | **FAIL** | Les **16 entrées** de `CATEGORY_EXPERIENCES` — dont Concert, Festival, Sport, Conférence… |
| 2 | Quelles catégories sont affichées dans VENDRE ? | **FAIL** | **Les mêmes 16 entrées** — dont Mariage, Baptême, Anniversaire… |
| 3 | Existe-t-il des catégories mélangées ? | **FAIL** | Oui — **aucun filtre** par `draft.universe` dans `create/category.tsx` |
| 4 | Les prix INVITER sont-ils corrects ? | **PARTIAL** | Grille RPC **correcte** ; UI n’affiche pas quantité / prix unitaire / palier |
| 5 | Les commissions VENDRE sont-elles correctes ? | **PASS** | Grille RPC conforme ; mobile **affiche** sans recalculer |
| 6 | Les partenaires utilisent-ils un seul wallet ? | **PASS** | `partners.user_id UNIQUE` — un compte partenaire par profil |
| 7 | Tous les calculs financiers sont-ils backend ? | **PARTIAL** | Devis via RPC ✅ ; projections et agrégats heuristiques côté React ❌ |

---

## Règle 1 — Univers INVITER

### Attendu

Accès privés uniquement. Jamais billetterie, vente, panier, checkout.  
Catégories autorisées : Mariage, Baptême, Anniversaire, Fiançailles, Réunion familiale, Cérémonie privée, Événement VIP privé, Réception.

Tarification accès INVORA (grille paliers) + affichage : quantité, prix unitaire, total, prochain palier.

### Constat

**Backend — PASS**

```88:102:supabase/migrations/20250601000009_business_finance_engine.sql
CREATE OR REPLACE FUNCTION public.calculate_inviter_unit_price(p_access_index INTEGER)
...
    WHEN p_access_index >= 501 THEN 300
    WHEN p_access_index >= 301 THEN 550
    WHEN p_access_index >= 151 THEN 650
    WHEN p_access_index >= 100 THEN 750
    WHEN p_access_index >= 31 THEN 850
    WHEN p_access_index >= 16 THEN 900
    ELSE 950
```

RPC `calculate_inviter_pricing_quote` — depuis `20260827000001_pricing_coherence.sql` le total n'est plus progressif par rang : `total = quantity × unit_price_for_quantity(quantity)`. `p_existing_count` reste dans la signature mais n'affecte plus le montant.

Mobile consomme le RPC via `fetchInviterPricingQuote` — **aucun calcul de palier en React**.

**Catégories — FAIL**

| Catégorie métier requise | Slug / label app | Visible mode INVITER ? |
|--------------------------|------------------|------------------------|
| Mariage | `mariage` | ✅ |
| Baptême | `bapteme` | ✅ |
| Anniversaire | `anniversaire` | ✅ |
| Fiançailles | — | ❌ absent |
| Réunion familiale | — | ❌ absent |
| Cérémonie privée | `soiree_privee` dans `CREATIVE_CATEGORIES` mais **absent** de la grille `CATEGORY_EXPERIENCES` | ❌ |
| Événement VIP privé | `experience_vip` | ✅ |
| Réception | — | ❌ absent |

**Catégories VENDRE visibles à tort en INVITER** (grille non filtrée) : Concert, Festival, Conférence, Sport, Exposition, Formation, Networking, Gala, Salon pro, Fashion Show, Lancement produit, Afterwork, Séminaire…

**Création — PARTIAL**

- `create/participants.tsx` : UI invités/rôles correcte ; pas de billetterie si `!isVendre` ✅
- Devis INVITER : une seule ligne « Tarif estimé » — **sans** quantité, prix unitaire accès, ni `nextTierHint` ❌
- `applyCategorySmartDefaults` préremplit `ticketPriceFcfa` même pour catégories inviter (stocké en draft, non affiché) ⚠️

**Hub / post-création — FAIL** (voir R7)

---

## Règle 2 — Univers VENDRE

### Attendu

Billetterie uniquement. Jamais accès privés, RSVP, confirmation d’invitation.  
Catégories : Concert, Festival, Conférence, Salon, Exposition, Formation, Masterclass, Sport, Gala, Spectacle, Networking, Forum.  
Chaque billet : prix, quantité, stock, revenu. Prix > 0 FCFA.

### Constat

**Backend — PASS**

- `calculate_vendre_pricing_quote` délègue `calculate_invora_commission` (grille conforme R3).
- Validation mobile : prix min. 100 FCFA (`validateParticipantsStep`) — stricte vs « > 0 » ✅

**Catégories — FAIL**

| Catégorie métier requise | Slug / label app | Visible mode VENDRE ? |
|--------------------------|------------------|------------------------|
| Concert | `concert` | ✅ (mais aussi en INVITER) |
| Festival | `festival` | ✅ |
| Conférence | `conference` | ✅ |
| Salon | `salon-pro` → slug `exposition` | ⚠️ libellé partiel |
| Exposition | `exposition` | ✅ |
| Formation | `formation` | ✅ |
| Masterclass | `seminaire` → slug `formation` | ⚠️ libellé partiel |
| Sport | `sport` | ✅ |
| Gala | `gala` | ✅ |
| Spectacle | — | ❌ absent |
| Networking | `networking` | ✅ |
| Forum | — | ❌ absent |

**Catégories INVITER visibles à tort en VENDRE** : Mariage, Baptême, Anniversaire, Expérience VIP…

`VENDRE_CATEGORY_SLUGS` (`business-universe.ts`) ne contient que 4 slugs (`concert`, `festival`, `sport`, `exposition`) — utilisé pour **défaut** si univers non choisi, **pas** pour filtrer la grille.

**Création VENDRE — PASS**

- Titre « Billetterie », champs prix / quantité, devis RPC avec Commission INVORA + Net organisateur ✅
- ⚠️ « Revenu potentiel · {priceFcfa * ticketQty} » calculé **en React** (affichage only, pas commission)

---

## Règle 3 — Commission INVORA

### Attendu

Calcul backend uniquement. Afficher avant publication : Prix billet, Commission INVORA, Net organisateur.

Grille FCFA : 5000–9999→500, 10000–19999→750, 20000–49999→1000, 50000–99999→1500, 100000–499999→2500, 500000+→5000.

### Constat — **PASS** (source de vérité)

```37:45:supabase/migrations/20250601000003_vendre_engine.sql
  v_commission := CASE
    WHEN p_price_fcfa >= 500000 THEN 5000
    WHEN p_price_fcfa >= 100000 THEN 2500
    WHEN p_price_fcfa >= 50000 THEN 1500
    WHEN p_price_fcfa >= 20000 THEN 1000
    WHEN p_price_fcfa >= 10000 THEN 750
    WHEN p_price_fcfa >= 5000 THEN 500
    ELSE 0
  END;
```

Mobile : `fetchVendrePricingQuote` → RPC uniquement. `create/participants.tsx` affiche les 3 lignes depuis la réponse RPC ✅

**Écart UI mineur** : `create/publish.tsx` n’affiche que `organizerNetFcfa / billet` sur la Mother Card preview — pas le détail commission sur l’écran publish (présent à l’étape participants).

---

## Règle 4 — Partenaires

### Attendu

Un seul partenaire, un seul compte, un seul wallet. Fonctionne INVITER + VENDRE. Aucune duplication.

### Constat — **PASS**

```17:24:supabase/migrations/20250601000001_remaining_tables.sql
CREATE TABLE public.partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
  ...
);
```

- Un profil → un enregistrement `partners` maximum.
- Commissions figées dans `partner_commission_ledger` ; retraits via `partner_withdrawal_requests`.
- `calculate_partner_commission(p_universe, p_metric)` : grilles distinctes inviter/vendre côté SQL.
- Mobile : `fetchPartnerCommissionQuote` → RPC ; pas de calcul de grille partenaire en React.

`partenaires.tsx` (Hub) : même écran pour les deux univers — conforme (partenaires transverses).

---

## Règle 5 — Finance backend-only

### Attendu

Paiements, commissions, retraits, revenus, balances : RPC Supabase / Edge Functions / backend — **jamais** calculés dans les composants React.

### Constat — **PARTIAL**

**Conforme**

| Opération | Implémentation |
|-----------|----------------|
| Devis INVITER | RPC `calculate_inviter_pricing_quote` |
| Devis VENDRE | RPC `calculate_vendre_pricing_quote` |
| Commission partenaire | RPC `calculate_partner_commission` |
| Soldes organisateur | RPC `get_organizer_balance_summary`, `get_organizer_finance_dashboard` |
| Ledger / rapports | RPC `get_finance_report`, `get_financial_ledger` |
| Edge Function | `supabase/functions/calculate-finance-quote` délègue RPC |

**Non conforme — calculs / projections en React**

| Fichier | Violation |
|---------|-----------|
| `create/participants.tsx` | `formatFcfa(priceFcfa * ticketQty)` — revenu potentiel VENDRE |
| `lib/smart-wallet-engine.ts` | `estimatedRevenueFcfa`, `projectedCommissionFcfa`, `recommendedWithdrawalFcfa`, courbe `net * 0.4`… |
| `lib/smart-partner-engine.ts` | `projectedRevenueFcfa` heuristique |
| `lib/event-health-engine.ts` | Score « Revenus » avec `Math.log10(revenue + 1)` côté client |
| `hooks/useDashboardKpis.ts` | `revenueEur * 655` conversion client |
| `components/ExperienceCardPremium.tsx` | `revenueEur * 655.957` |
| `services/experience-finance.service.ts` | `sumPaid()` agrège lignes RPC — acceptable pour **affichage** si lignes backend ; reste une agrégation client |

**Note** : afficher une valeur RPC (`formatFcfa(row.organizerNetFcfa)`) est conforme. Recalculer commission, palier ou net en JS ne l’est pas.

---

## Règle 6 — Audit création

### INVITER — ne jamais afficher billet / vente / revenu billet / commission billet

| Écran | Verdict | Détail |
|-------|---------|--------|
| `create/universe.tsx` | ✅ | Choix INVITER explicite |
| `create/category.tsx` | ❌ | Grille inclut catégories billetterie |
| `create/participants.tsx` | ✅ | UI rôles invités ; devis = « Tarif estimé » total accès INVORA |
| `create/publish.tsx` | ✅ | Montant = `totalFcfa` inviter via RPC |

### VENDRE — ne jamais afficher invitation privée / RSVP / confirmation / accès gratuits

| Écran | Verdict | Détail |
|-------|---------|--------|
| `create/category.tsx` | ❌ | Grille inclut Mariage, Baptême, VIP… |
| `create/participants.tsx` | ✅ | « Billetterie », prix, stock, commission RPC |
| `create/publish.tsx` | ✅ | Net organisateur / billet |

**Verdict R6 : PARTIAL** — étapes participants/publish respectent le mode ; **category.tsx casse la règle** (mélange catalogue).

---

## Règle 7 — Validation écrans

Contrôle des 11 zones demandées.

| Écran | Mélanges identifiés | Gravité |
|-------|---------------------|---------|
| **Accueil** | Pill « Revenus » sur MC INVITER ; pas de badge texte INVITER/VENDRE | ⚠️ |
| **Mother Cards** | `EventOsMotherCardItem` : grille Invités · Billets · Scans · Revenus pour **tous** les modes | ❌ |
| **Création** | Catalogue catégories non filtré ; `smart-create-engine` préremplit prix billet en draft inviter | ❌ |
| **Hub** | `EventOsHubSectionNav` : Invitations **et** Billets toujours visibles ; timeline « Revenus » pour inviter | ❌ |
| **Participants** (create) | OK par branche `isVendre` ; revenu potentiel calculé client (vendre) | ⚠️ |
| **Invitations** | Module vocabulaire OK ; accessible depuis nav Hub sur event **VENDRE** | ❌ |
| **Billets** | Module OK ; accessible depuis nav Hub sur event **INVITER** | ❌ |
| **Wallet** (Hub) | Titre « Revenus » pour inviter ; contenu invitations OK en dessous | ⚠️ |
| **Partenaires** | Transverse — OK | ✅ |
| **Revenus** (Finance tab) | Agrégats multi-univers — attendu pour organisateur | ✅ |
| **Statistiques** | `HubKpiGrid` 6 KPI identiques ; bloc Revenus si `hub.finance` sans filtre inviter | ❌ |

Référence croisée : `docs/BUSINESS_FLOW_VALIDATION.md` (verdict PARTIAL, mêmes écarts Hub/KPI).

---

## Synthèse séparation INVITER / VENDRE

```
                    BACKEND (Supabase RPC)          MOBILE UI
                    ────────────────────          ──────────
Univers persisté    ✅ events.universe            ✅ badge hero / liste
Tarifs INVITER      ✅ grille paliers             ⚠️ affichage incomplet
Commissions VENDRE  ✅ grille fixe               ✅ via RPC
Catégories          ❌ pas de contrainte DB      ❌ grille mixte
Hub modules         ✅ hubGroupsForUniverse       ❌ nav 13 sections statiques
Création            ✅ branche participants       ❌ category non filtrée
Finance             ✅ settlements figés          ⚠️ projections JS
```

---

## Corrections P0 (bloquantes PASS)

1. **`lib/category-universe-rules.ts`** (nouveau) — listes canoniques INVITER / VENDRE alignées mission ; `categoriesForUniverse(universe)`.
2. **`create/category.tsx`** — `FlatList` filtrée par `draft.universe` ; bloquer sélection hors liste.
3. **`lib/event-os-hub-sections.ts`** — `hubSectionsForUniverse()` : masquer `invitations` en VENDRE, `tickets` en INVITER ; réordonner priorités.
4. **`EventOsHubSectionNav`** — prop `universe`.
5. **`EventOsMotherCardItem` + `HubKpiGrid` + `statistiques.tsx`** — KPI mode-aware ; masquer Revenus / Billets selon univers.
6. **Garde-routes** — redirect `invitations.tsx` si vendre ; `billets.tsx` si inviter.
7. **`create/participants.tsx` (INVITER)** — afficher `quantity`, `unitPriceFcfa`, `totalFcfa`, `nextTierHint` depuis RPC.
8. **Supprimer projections finance JS** — `smart-wallet-engine`, `smart-partner-engine` : afficher RPC ou empty state, pas de `* 0.6` / `* 1.1`.

---

## Corrections P1 (catalogue & polish)

- Ajouter slugs manquants : `fiancailles`, `reunion_familiale`, `ceremonie_privee`, `reception`, `spectacle`, `forum`, `masterclass`, `salon`.
- Retirer ou remapper catégories hors canon (ex. « Fashion Show » → spectacle ou gala).
- Ne pas préremplir `ticketPriceFcfa` / `ticketQuantity` quand `universe === 'inviter'`.
- Wallet Hub INVITER : titre « Accès & présences » au lieu de « Revenus ».

---

## Fichiers audités

| Domaine | Fichiers |
|---------|----------|
| Catégories | `lib/creative-categories.ts`, `lib/category-experience.ts`, `lib/business-universe.ts`, `create/category.tsx` |
| Tarification | `services/finance.service.ts`, `services/experience-pricing.service.ts`, `create/participants.tsx`, `create/publish.tsx` |
| SQL | `20250601000009_business_finance_engine.sql`, `20250601000003_vendre_engine.sql`, `20250601000004_partner_engine.sql` |
| Partenaires | `partners` table, `services/experience-partner.service.ts`, `evenements/[id]/partenaires.tsx` |
| Hub / listes | `EventOsMotherCardItem.tsx`, `EventOsHubSectionNav.tsx`, `event-os-hub-sections.ts`, `accueil.tsx`, `statistiques.tsx`, `wallet.tsx` |
| Finance client | `smart-wallet-engine.ts`, `smart-partner-engine.ts`, `event-health-engine.ts`, `experience-finance.service.ts` |

---

## Verdict final (critère mission)

> **PASS uniquement si INVITER et VENDRE sont totalement séparés au niveau métier tout en partageant la même Mother Card et le même Hub.**

### **FAIL**

- **Métier backend** : pricing et commissions **conformes** ; partenaire **unique** ✅  
- **Séparation totale** : **non** — catalogue catégories mixte, Hub nav mixte, KPI mixtes, routes croisées invitations/billets, affichage tarif INVITER incomplet, projections financières en React ❌  

Relancer l’audit après lot P0 pour viser **PASS**.
