# DESIGN AUDIT — INVORA V1

**Date :** 2025-06-01  
**Références :** Apple HIG · Stripe Dashboard · Notion · Canva · design tokens `apps/mobile/design/`

---

## Verdict global

**Deux vitesses visuelles** : création Mother Card = **premium** (7/10) ; Hub opérationnel = **admin générique** (4/10).  
Niveau global estimé : **5/10** vs cible Apple/Stripe (8+/10).

| Référent | Score INVORA | Écart |
|----------|--------------|-------|
| Apple | 5 | Hiérarchie, densité hub |
| Stripe | 4 | Tables, dashboards |
| Notion | 5 | Navigation modules |
| Canva | 6 | Create flow, variants |
| Eventbrite | 5 | Liste events OK, hub non |

---

## 1. Cartes

### Fortes (premium)
| Composant | Fichier | Note |
|-----------|---------|------|
| `MotherCardVisual` | create/ | 8/10 — identité forte |
| `ExperienceCardPremium` | components/ | 7/10 |
| `DigitalPassCard` | public/ | 7/10 |
| `SmartWalletCard` | wallet/ | 6/10 |
| `InvoraIdentityCard` | account/ | 6/10 — nouveau |
| `PremiumCategoryCard` | create/ | 7/10 |
| `VariantCard` | creative/ | 6/10 |

### Faibles (cheap / générique)
| Composant | Problème | Note |
|-----------|----------|------|
| `HubStatPair` | Chiffre + label plat, pas de motion | 3/10 |
| `HubDataTable` | Table HTML-like, pas Stripe | 3/10 |
| `ExperienceRowCard` | Liste utilitaire | 4/10 |
| `HubKpiGrid` | Grille sans hiérarchie | 4/10 |
| `QuoteSummaryCard` | Fonctionnel, pas émotion | 5/10 |
| `EventHealthCard` | Gauge sans contexte action | 5/10 |

**Sévérité : P1 (hub cards)**

---

## 2. Listes

| Liste | Densité | Hiérarchie | Verdict |
|-------|---------|------------|---------|
| `WalletHistoryList` | OK | Moyenne | P2 |
| `ScannerHistoryList` | Haute | Faible | P1 |
| `TeamMemberList` | Haute | Moyenne | P1 |
| Hub tables (invitations, billets) | Haute | Faible | **P0** |
| `ExperienceRowCard` list | OK | OK | P2 |

**Problème récurrent :** listes = colonnes égales, pas de row hero, pas de swipe actions.

---

## 3. Formulaires

| Formulaire | Qualité | Problème |
|------------|---------|----------|
| Create info/location | Bon | Labels OK |
| `PublicProfileEditor` | Moyen | Pas de preview live |
| Auth enter/verify | Minimal | Pas premium |
| Hub paramètres | Read-only | Pas formulaire |

**Hardcoded colors :** ~30+ occurrences `#888`, `#fff`, rgba inline hors tokens (post-1A partiellement corrigé).

**Sévérité : P2**

---

## 4. Dashboards

| Dashboard | Composants | Verdict |
|-----------|------------|---------|
| Accueil KPI | `DashboardKpiGrid` | 4/10 — 4 métriques sans story |
| Hub Aperçu | Health + Insights + Timeline + KPI + Portal | **2/10** — mur de widgets |
| Scanner | `ScannerDashboard` | 6/10 |
| Finance | Partiel | 4/10 |
| Team | `TeamCommandDashboard` | 5/10 |

**Densité excessive :** Hub index = **7 sections** avant modules. Apple Reviewer rejetterait la surcharge.

**Sévérité : P0 (hub index density)**

---

## 5. Hubs & navigation visuelle

| Élément | Problème |
|---------|----------|
| `MotherCardHubNav` | 12 chips horizontaux — scroll fatigant |
| `HubPortalGrid` | Icônes génériques Ionicons |
| `HubModuleShell` | Cohérent mais froid |
| `BottomNav` | 4 tabs — OK mais scanner/finance absents |

**Manque d’émotion** sur tous les écrans hub sauf hero cover.

---

## 6. Composants premium / créatif

| Composant | Différenciation | Répétitif ? |
|-----------|-----------------|-------------|
| `LiveSupportRender` | Forte | Non |
| `StyleVariantPicker` | Forte | Non |
| `SubStylePicker` | Moyenne | Oui (picker pattern) |
| `BlueprintPicker` | Faible | Oui |
| `CinematicHero` | Forte (landing) | — |

**Supports / affiches :** preview create = premium ; hub studio = `Alert.alert` pour download → **cassure premium**.

---

## 7. Typographie & tokens

**Canon :** `design/typography.ts`, `constants/theme.ts`

| Problème | Impact |
|----------|--------|
| `fonts.serif` sous-utilisé hors create/hero | Identité faible hub |
| Tailles 10px uppercase partout | Lisibilité mobile limite |
| Spacing cohérent | ✅ |
| Shadows premium (`design/shadows.ts`) | Utilisés create, pas hub |

**Sévérité : P2**

---

## 8. États vides / loading / erreur

| Composant | Qualité |
|-----------|---------|
| `EmptyState` | 6/10 — générique |
| `LoadingState` | 5/10 |
| `ErrorState` | 5/10 |
| `Skeleton` | 4/10 — peu utilisé |
| `OfflineState` | 6/10 — scanner |

**Écrans vides :** Hub modules avec 0 données = empty OK mais sans illustration brand.

---

## 9. Dette design (inventaire)

| Dette | Fichiers touchés | Priorité |
|-------|------------------|----------|
| Hex hardcodés | studio, team, scanner | P1 |
| Hub vs Create design gap | hub/* vs create/* | **P0** |
| `Screen` vs `HubScreenLayout` | studio off-layout | P1 |
| Alert natif vs modals premium | studio, wallet stubs | P1 |
| Ionicons seuls | portal grid | P2 |

---

## 10. Benchmark émotionnel

| Moment | Émotion visée | Ressenti actuel |
|--------|---------------|-----------------|
| Première ouverture | Wow | Landing OK |
| Choix catégorie | Créativité | ✅ Fort |
| Publication | Célébration | SuccessState basique |
| Hub premier accès | Contrôle | Overwhelm |
| Scanner succès | Satisfaction | ✅ ScannerFullScreenResult |
| Identity reveal | Fierté | Moyen (4A) |

---

## Recommandations design (audit only)

1. **P0** — Hub index : 1 hero + portal grid (retirer 5 widgets Event OS de l’index)
2. **P0** — Unifier `HubDataTable` vers pattern Stripe row
3. **P1** — Appliquer shadows + serif aux titres hub
4. **P1** — Remplacer Alert par bottom sheets premium
5. **P2** — Illustrations empty states brandées
