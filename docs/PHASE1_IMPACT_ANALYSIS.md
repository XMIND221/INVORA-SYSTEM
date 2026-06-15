# PHASE 1 — IMPACT ANALYSIS

**Date :** 2025-06-01  
**Méthode :** inventaire `docs/DEPRECATED.md` + grep imports actifs + `scripts/phase1-impact-count.mjs` + `scripts/audit-rpc-unused.mjs`  
**Périmètre :** suppressions et fusions documentées Phase 1 (pas la refonte finance UI ni la stack Web design — hors scope immédiat).

---

## Synthèse exécutive

| Métrique | Périmètre core (mobile) | + Web mort | + Ajustements layouts |
|----------|------------------------:|-----------:|----------------------:|
| **Lignes supprimées** | **~2 134** | **+187** | **~+25** (entrées `_layout`) |
| **Fichiers supprimés** | **38** | **+2** | 0 |
| **Routes supprimées** | **9** | — | **9** enregistrements Stack/Tabs |
| **Fusions hooks / resolvers** | **1 fusion lib** · **0 hook React fusionné** | — | — |
| **RPC candidates suppression** | **67** audit · **1** confirmée Phase 1 | — | — |

```
Impact code net estimé (core)     ~2 160 lignes
Fichiers touchés (DELETE)         38 mobile (+2 web optionnels)
Routes legacy retirées            9 fichiers route
Réduction bundle (estimée)        ~45–55 Ko TS/TSX non minifié
```

> **Reproductibilité :** `node scripts/phase1-impact-count.mjs`  
> **RPC :** `node scripts/audit-rpc-unused.mjs`

---

## 1. Lignes de code supprimées

### 1.1 Mobile — inventaire confirmé (`DEPRECATED.md`)

| Catégorie | Fichiers | Lignes |
|-----------|----------|-------:|
| Composants orphelins | 21 | 1 723 |
| Hooks morts | 5 | 74 |
| Services morts | 1 | 117 |
| Routes redirect legacy | 9 | 85 |
| Lib fusion (`event-next-action.ts`) | 1 | 23 |
| **Sous-total mobile** | **37** | **2 022** |

*Note : `event-hub-action.ts` (37 lignes) est **conservé** après fusion — réduction nette lib = 23 lignes.*

### 1.2 Web — code mort confirmé (option Phase 1)

| Fichier | Lignes | Imports externes |
|---------|-------:|------------------|
| `src/integration/lovable/finance-mock.ts` | 112 | 1 (`finance.store.ts`) |
| `src/store/finance.store.ts` | 75 | **0** |
| **Sous-total web** | **187** | — |

### 1.3 Ajustements non-fichiers

| Cible | Lignes ~supprimées |
|-------|-------------------:|
| `app/auth/_layout.tsx` (login, register) | 2 |
| `app/(tabs)/_layout.tsx` (parametres, partenaires) | 2 |
| `app/(tabs)/evenements/_layout.tsx` (inviter, vendre) | 2 |
| `app/(tabs)/evenements/create/_layout.tsx` (access, config, recap) | 3 |
| **Sous-total layouts** | **~9–25** |

### 1.4 Total consolidé

| Scénario | Lignes |
|----------|-------:|
| **Phase 1 core (mobile seul)** | **~2 134** |
| **Phase 1 + web finance mort** | **~2 321** |
| **+ nettoyage layouts** | **~2 350** |

**Non compté ici (unification, pas suppression pure) :**
- Web `design.service.ts` → migration creative engine 033 (refactor, pas DELETE)
- `lib/variant-visual-dna.ts` — 15 lignes `@deprecated` (fonction conservée ou inline, pas fichier entier)
- Stack finance mobile `/(tabs)/finance/*` — ~6 écrans actifs, hors `DEPRECATED.md`

---

## 2. Fichiers supprimés

### 2.1 Composants (21)

```
apps/mobile/components/
  experience-hub/ExperienceDashboardNav.tsx
  create/CompactCategoryCard.tsx
  create/CategoryGridCard.tsx
  create/PremiumVariantCard.tsx
  ExperienceCardPremium.tsx
  EventCard.tsx
  WalletCardPremium.tsx
  AccessCard.tsx
  creative/SupportPreviewCard.tsx
  public/PublicHero.tsx
  public/PublicHowItWorks.tsx
  public/PublicSocialProof.tsx
  public/PublicActionGrid.tsx
  public/PublicQuickLookup.tsx
  public/PublicPassView.tsx
  wallet/WalletDashboard.tsx
  ux/TierTable.tsx
  ux/StatusBanner.tsx
  ux/QuickActionGrid.tsx
  ScannerResult.tsx
  ScannerResultSheet.tsx
```

**Vérification imports :** 0 import actif hors chaîne re-export interne (`EventCard` → `ExperienceCardPremium`, `AccessCard` → `WalletCardPremium`).

### 2.2 Hooks (5)

```
hooks/usePublishExperience.ts
hooks/usePartnerDashboard.ts
hooks/useInviterQuote.ts
hooks/useVendreQuote.ts
hooks/useWalletAnalytics.ts
```

**Vérification imports :** 0 import externe (fichiers autonomes).

### 2.3 Services (1)

```
services/public-access.service.ts
```

**Import résiduel :** `PublicPassView.tsx` uniquement (lui-même orphelin — 0 route active).

### 2.4 Lib (1, fusion)

```
lib/event-next-action.ts   → fusionné dans lib/event-hub-action.ts
```

### 2.5 Routes (9)

```
app/(tabs)/evenements/create/access.tsx
app/(tabs)/evenements/create/config.tsx
app/(tabs)/evenements/create/recap.tsx
app/auth/login.tsx
app/auth/register.tsx
app/(tabs)/parametres.tsx
app/(tabs)/partenaires.tsx
app/(tabs)/evenements/inviter.tsx
app/(tabs)/evenements/vendre.tsx
```

**Conservé volontairement :** `create/index.tsx` (redirect → `category`).

### 2.6 Web optionnel (2)

```
src/integration/lovable/finance-mock.ts
src/store/finance.store.ts
```

### 2.7 Total fichiers

| Périmètre | Fichiers DELETE |
|-----------|----------------:|
| Mobile core | **38** |
| + Web optionnel | **40** |

---

## 3. Routes supprimées

| # | Route publique | Fichier | Cible actuelle | Stack parent |
|---|----------------|---------|----------------|--------------|
| 1 | `/auth/login` | `auth/login.tsx` | `/auth/enter` | `auth/_layout` |
| 2 | `/auth/register` | `auth/register.tsx` | `/auth/enter` | `auth/_layout` |
| 3 | `/(tabs)/parametres` | `(tabs)/parametres.tsx` | `/(tabs)/compte` | `(tabs)/_layout` |
| 4 | `/(tabs)/partenaires` | `(tabs)/partenaires.tsx` | `/(tabs)/evenements` | `(tabs)/_layout` |
| 5 | `/(tabs)/evenements/inviter` | `evenements/inviter.tsx` | `/(tabs)/evenements` | `evenements/_layout` |
| 6 | `/(tabs)/evenements/vendre` | `evenements/vendre.tsx` | `/(tabs)/evenements` | `evenements/_layout` |
| 7 | `.../create/access` | `create/access.tsx` | `create/participants` | `create/_layout` |
| 8 | `.../create/config` | `create/config.tsx` | `create/access` → chain | `create/_layout` |
| 9 | `.../create/recap` | `create/recap.tsx` | `create/publish` | `create/_layout` |

**Total : 9 routes fichier supprimées** + **9 entrées** `Stack.Screen` / `Tabs.Screen` dans les `_layout`.

**Non supprimées (actives Hub 0.6) :**
- `evenements/[id]/parametres` — paramètres événement (réel)
- `evenements/[id]/partenaires` — partenaires événement (réel)

---

## 4. Hooks fusionnés

| Type | Nombre | Détail |
|------|-------:|--------|
| **Hooks React fusionnés** | **0** | Les 5 hooks listés sont **supprimés** ; remplacements déjà en place |
| **Fusions lib / resolver** | **1** | `event-hub-action.ts` ← `event-next-action.ts` |
| **Hooks supprimés (sans fusion)** | **5** | Voir §2.2 |

### Détail fusion `event-hub-action` + `event-next-action`

| | `event-hub-action.ts` | `event-next-action.ts` |
|--|----------------------|------------------------|
| **Consommateur** | `evenements/[id]/index.tsx` | `ExperienceRowCard.tsx` |
| **Retour** | `{ label, kind: HubActionKind }` | `string` |
| **Action Phase 1** | **Conserver + étendre** | **Supprimer** |

`ExperienceRowCard` devra appeler `resolveEventHubAction(event).label` (1 ligne d'import à changer).

**Pourquoi 0 hook React fusionné :** `usePartnerDashboard` ≠ fusion avec `usePartnerFinanceDashboard` (suppression du doublon mort). `useInviterQuote` / `useVendreQuote` — suppression directe, wizard utilise déjà RPC inline.

---

## 5. RPC candidates à suppression

### 5.1 Chiffres audit (`scripts/audit-rpc-unused.mjs`)

| Métrique | Valeur |
|----------|-------:|
| RPC définies (migrations) | 197 |
| RPC appelées client/edge/scripts | 111 |
| RPC jamais appelées client | 83 |
| **Candidates audit (hors triggers/internes SQL)** | **67** |
| **Suppression confirmée Phase 1** | **1** |

### 5.2 Suppression immédiate (Tier 1 — risque faible)

| RPC | Migration | Client | Action |
|-----|-----------|--------|--------|
| `validate_access_scan_temp` | 023 | 0 | DROP après vérif cloud — remplacée par `validate_access_scan_anon` |

### 5.3 Candidates audit (Tier 2 — 67 RPC)

Liste complète générée par `node scripts/audit-rpc-unused.mjs` (sortie après `---`).

**Exemples :**
`_complete_ticket_payment_internal`, `append_financial_ledger`, `build_universal_qr_payload`, `calculate_inviter_unit_price`, `cancel_pass`, `compute_digital_pass_signature`, …

> ⚠️ **La majorité des 67 RPC sont des helpers SQL** appelés par d'autres fonctions, triggers ou flux checkout — **ne pas supprimer en bloc**.

### 5.4 Classification recommandée Phase 1

| Tier | Nombre | Action Phase 1 | Risque |
|------|-------:|----------------|--------|
| **T1 — Morte confirmée** | 1 | DROP migration | 🟢 Faible |
| **T2 — Audit manuel** | 67 | Inventorier appels SQL internes | 🟠 Élevé si DROP aveugle |
| **T3 — Unification Web** | 1 | `upsert_event_design_identity` → creative 033 | 🟡 Moyen (refactor, pas DROP) |

**Recommandation :** Phase 1 ne supprime que **1 RPC** ; traiter les 67 en **Phase 1b** avec grep `supabase/migrations` + tests d'intégration.

---

## 6. Risques de régression par suppression

Légende risque : 🟢 Faible · 🟡 Moyen · 🔴 Élevé · ⚪ Nul (0 import)

### 6.1 Composants (21 fichiers)

| Fichier | Risque | Cause potentielle | Mitigation |
|---------|--------|-------------------|------------|
| `ExperienceDashboardNav.tsx` | ⚪ | 0 import | Suppression directe |
| `CompactCategoryCard.tsx` | ⚪ | 0 import | — |
| `CategoryGridCard.tsx` | ⚪ | 0 import | — |
| `PremiumVariantCard.tsx` | ⚪ | 0 import | — |
| `ExperienceCardPremium.tsx` | ⚪ | 0 import (sauf `EventCard`) | Supprimer avec `EventCard` |
| `EventCard.tsx` | ⚪ | Re-export only | — |
| `WalletCardPremium.tsx` | ⚪ | 0 import (sauf `AccessCard`) | — |
| `AccessCard.tsx` | ⚪ | Re-export only | — |
| `SupportPreviewCard.tsx` | ⚪ | 0 import | — |
| `PublicHero.tsx` | ⚪ | Remplacé par `landing/CinematicHero` | — |
| `PublicHowItWorks.tsx` | ⚪ | Remplacé par `landing/PremiumHowItWorks` | — |
| `PublicSocialProof.tsx` | 🟢 | Orphelin — jamais câblé landing | Vérifier roadmap marketing |
| `PublicActionGrid.tsx` | 🟢 | Orphelin | Idem |
| `PublicQuickLookup.tsx` | 🟢 | Orphelin (lookup via `PublicCodeLookup` actif) | — |
| `PublicPassView.tsx` | ⚪ | 0 import route | — |
| `WalletDashboard.tsx` | ⚪ | 0 import | `buildWalletDashboard` reste dans `wallet-engine` |
| `TierTable.tsx` | ⚪ | 0 import | — |
| `StatusBanner.tsx` | ⚪ | 0 import | — |
| `QuickActionGrid.tsx` | ⚪ | 0 import | — |
| `ScannerResult.tsx` | ⚪ | 0 import | `ScannerFullScreenResult` actif |
| `ScannerResultSheet.tsx` | ⚪ | 0 import | — |

### 6.2 Hooks (5 fichiers)

| Fichier | Risque | Cause potentielle | Mitigation |
|---------|--------|-------------------|------------|
| `usePublishExperience.ts` | ⚪ | 0 import | `useCreateMotherCard` + `mother-card.service` canon |
| `usePartnerDashboard.ts` | ⚪ | 0 import | `usePartnerFinanceDashboard` actif |
| `useInviterQuote.ts` | ⚪ | 0 import | RPC wizard / `calculate_inviter_pricing_quote` |
| `useVendreQuote.ts` | ⚪ | 0 import | RPC wizard |
| `useWalletAnalytics.ts` | ⚪ | 0 import | Analytics via services wallet |

### 6.3 Services (1 fichier)

| Fichier | Risque | Cause potentielle | Mitigation |
|---------|--------|-------------------|------------|
| `public-access.service.ts` | 🟢 | Types importés par `PublicPassView` (orphelin) | Supprimer service + `PublicPassView` ensemble ; canon = `digital-pass.service` |

### 6.4 Lib fusion (1 fichier)

| Fichier | Risque | Cause potentielle | Mitigation |
|---------|--------|-------------------|------------|
| `event-next-action.ts` | 🟡 | Labels CTA liste expériences ≠ hub si fusion naïve | Mapper `resolveEventHubAction(e).label` dans `ExperienceRowCard` ; tests visuels liste + hub |

### 6.5 Routes legacy (9 fichiers)

| Route | Risque | Cause potentielle | Mitigation |
|-------|--------|-------------------|------------|
| `auth/login` | 🟡 | Deep links externes `/auth/login?redirect=…` | Configurer redirect Expo Linking → `/auth/enter` **avant** DELETE |
| `auth/register` | 🟡 | Bookmarks / docs README | Idem + MAJ `apps/mobile/README.md` |
| `(tabs)/parametres` | 🟢 | Redirect compte | Liens internes déjà vers `compte` |
| `(tabs)/partenaires` | 🟢 | Redirect evenements | Hub `[id]/partenaires` actif |
| `evenements/inviter` | 🟢 | Redirect liste | — |
| `evenements/vendre` | 🟢 | Redirect liste | — |
| `create/access` | 🟡 | Deep links docs Phase 18/33 | MAJ docs ; redirect linking si URLs publiées |
| `create/config` | 🟡 | Chaîne config→access | Supprimer les 3 routes create legacy ensemble |
| `create/recap` | 🟡 | Ancien flux wizard 4 étapes | Wizard V3 = `publish` direct |

### 6.6 Web optionnel (2 fichiers)

| Fichier | Risque | Cause potentielle | Mitigation |
|---------|--------|-------------------|------------|
| `finance-mock.ts` | ⚪ | 1 import (`finance.store`) | — |
| `finance.store.ts` | ⚪ | 0 import dans `src/` | `OrganizerFinancePage` utilise déjà RPC (Phase 0.5) |

### 6.7 RPC

| RPC | Risque | Cause potentielle | Mitigation |
|-----|--------|-------------------|------------|
| `validate_access_scan_temp` | 🟢 | 0 client ; scanner utilise `validate_access_scan_anon` | Vérifier logs cloud 30j puis DROP |
| 67 RPC Tier 2 | 🔴 | Helpers appelés en SQL cascade | Grep `supabase/migrations` + test E2E avant tout DROP |
| `upsert_event_design_identity` | 🟡 | `DesignStudioPage` Web actif | Migrer vers `get_creative_studio` / 033 avant DROP |

---

## 7. Plan d'exécution recommandé (ordre sécurisé)

```
1. Cloud VERT (verify:create-experience)
2. Fusion event-hub-action ← event-next-action + test ExperienceRowCard
3. DELETE composants/hooks/services (0 import — batch safe)
4. Configurer redirects deep links (auth, create legacy)
5. DELETE 9 routes + nettoyer _layout
6. Web: DELETE finance-mock + finance.store
7. DROP RPC validate_access_scan_temp (migration dédiée)
8. Audit Tier 2 RPC (Phase 1b — pas en bloc)
```

---

## 8. Tests de non-régression minimaux

| Zone | Test |
|------|------|
| Liste expériences | CTA `ExperienceRowCard` affiche label cohérent post-fusion |
| Hub aperçu | Prochaine action inchangée (`index.tsx`) |
| Wizard create | Navigation category → publish sans routes legacy |
| Auth | Deep link `/auth/login` → `/auth/enter` |
| Public pass | `access.tsx` / `ticket.tsx` / `pass.tsx` avec `GuestPassExperience` |
| Scanner | Validation scan production |
| Finance Web | `OrganizerFinancePage` sans store mock |

---

## 9. Réponses directes

| Question | Réponse |
|----------|---------|
| **Lignes supprimées ?** | **~2 134** mobile · **~2 321** avec web mort · **~2 350** avec layouts |
| **Fichiers supprimés ?** | **38** mobile (+ **2** web optionnels = **40**) |
| **Routes supprimées ?** | **9** fichiers route (+ **9** entrées layout) |
| **Hooks fusionnés ?** | **0** hook React · **1** fusion lib (`event-hub-action` ← `event-next-action`) |
| **RPC candidates ?** | **67** audit client · **1** suppression confirmée (`validate_access_scan_temp`) |

---

## 10. Références

- `docs/DEPRECATED.md` — registre suppressions
- `docs/DUPLICATIONS.md` — fusions et sources de vérité
- `docs/ROUTES.md` — carte routes legacy
- `docs/RPC_REGISTRY.md` — RPC mortes / supprimables
- `docs/PHASE0_6_REPORT.md` — autorisation Hub + liste Phase 1
- `scripts/phase1-impact-count.mjs` — recomptage lignes/fichiers
- `scripts/audit-rpc-unused.mjs` — audit RPC client
