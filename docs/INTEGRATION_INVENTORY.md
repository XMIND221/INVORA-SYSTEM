# INTEGRATION INVENTORY — Event OS UI → INVORA Mobile

> Date : 2026-06-11  
> Source package : `_ui-package/event-os-main/` (Vite + TanStack Router — **référence design uniquement**)  
> Cible : `apps/mobile/` (Expo Router + React Native)

## Légende

| Tag | Signification |
|-----|---------------|
| **CANONICAL** | Nouvelle expérience Event OS — référence unique |
| **LEGACY** | Ancienne UI — remplacée ou redirigée, ne doit plus être visible |
| **ORPHAN** | Route/composant existant sans lien navigation clair |
| **DEAD** | Code non référencé — candidat suppression |

---

## 1. Navigation principale

| Route Expo | Label tab | Package web | Statut |
|------------|-----------|-------------|--------|
| `/(tabs)/accueil` | Accueil | `/` | **CANONICAL** — `EventOsScreen` + données `useOrganizerEvents` |
| `/(tabs)/evenements/index` | Mother Cards | `/mother-cards` | **CANONICAL** — `EventOsMotherCardItem` |
| Centre FAB | Créer | `/mother-cards/create` | **CANONICAL** — `BottomNav` + `useCreateExperience` |
| `/(tabs)/wallet/index` | Accès | `/access` | **CANONICAL** — `useWalletWithOfflineFallback` |
| `/(tabs)/compte/index` | Compte | `/account` | **CANONICAL** — `useUniversalProfile` |
| `/(tabs)/scanner` | — | — | **ORPHAN** (tab caché, accès via Hub/scanner-share) |
| `/(tabs)/finance` | — | — | **ORPHAN** (tab caché, accès via wallet organisateur) |

**Layout :** `app/(tabs)/_layout.tsx` — **CANONICAL** (4 tabs + FAB)  
**Tab bar :** `components/BottomNav.tsx` — **CANONICAL** (Event OS pill + FAB central)

---

## 2. Écrans principaux

### Accueil
| Fichier | Statut | Backend |
|---------|--------|---------|
| `app/(tabs)/accueil.tsx` | **CANONICAL** | `useOrganizerEvents`, `useWalletWithOfflineFallback`, `useAuth` |
| `components/home/HomeMotherCardOnboarding.tsx` | **LEGACY** | Remplacé par `EventOsEmptyHero` |
| `components/mother-card/MotherCardPremiumCard.tsx` (accueil) | **LEGACY** | Remplacé par hero Event OS inline |

### Mother Cards (liste)
| Fichier | Statut | Backend |
|---------|--------|---------|
| `app/(tabs)/evenements/index.tsx` | **CANONICAL** | `useOrganizerEvents`, `experience-filters` |
| `components/event-os-ui/EventOsMotherCardItem.tsx` | **CANONICAL** | `computeMotherCardListSummary`, métriques events |

### Accès
| Fichier | Statut | Backend |
|---------|--------|---------|
| `app/(tabs)/wallet/index.tsx` | **CANONICAL** | `useWalletWithOfflineFallback`, `useWalletHistory` |
| `components/wallet/SmartWalletCard.tsx` | **CANONICAL** (carte détail) | `wallet.service` RPC |
| `components/states/PremiumEmptyState.tsx` (wallet) | **LEGACY** | Remplacé par `EventOsSurfaceCard` empty |

### Compte
| Fichier | Statut | Backend |
|---------|--------|---------|
| `app/(tabs)/compte/index.tsx` | **CANONICAL** | `useAuth`, `useUniversalProfile`, `signOut` |
| `components/mother-card/MotherCardStrip.tsx` (compte) | **LEGACY** | Remplacé par carte identité Event OS |
| Sous-écrans `compte/*` | **CANONICAL** (inchangés, menu Event OS) | services identity existants |

### Création
| Fichier | Statut | Backend |
|---------|--------|---------|
| `app/(tabs)/evenements/create/*` | **CANONICAL** (flow existant) | `ExperienceCreateContext`, Supabase RPC |
| Package `mother-cards.create.tsx` | **LEGACY** (web mock) | Non porté — flow mobile conservé |

---

## 3. Hub opérationnel

| Section Event OS | Route mobile | Statut |
|------------------|--------------|--------|
| Aperçu | `evenements/[id]/index` | **CANONICAL** + `EventOsHubSectionNav` |
| Invitations | `evenements/[id]/invitations` | **CANONICAL** |
| Billets | `evenements/[id]/billets` | **CANONICAL** |
| Badges | `evenements/[id]/badges` | **CANONICAL** |
| Pass | `evenements/[id]/pass-digitaux` | **CANONICAL** |
| Participants | `evenements/[id]/participants` | **CANONICAL** |
| Équipe | `evenements/[id]/equipe` | **CANONICAL** |
| Scanner | `evenements/[id]/scanner-share` | **CANONICAL** |
| Partenaires | `evenements/[id]/partenaires` | **CANONICAL** |
| Revenus | `evenements/[id]/wallet` | **CANONICAL** |
| Statistiques | `evenements/[id]/statistiques` | **CANONICAL** |
| Supports | `evenements/[id]/studio` | **CANONICAL** |
| Paramètres | `evenements/[id]/parametres` | **CANONICAL** |

**Mapping :** `lib/event-os-hub-sections.ts`  
**Hub engine :** `lib/event-hub-os.ts`, `hooks/useExperienceHub.ts` — **CANONICAL**  
**Composants hub contenu :** `EventCommandCenter`, `HubModePanel`, etc. — **CANONICAL** (backend branché)  
**Package web hub monolithique :** `mother-cards.$id.tsx` + `lib/mock/invora.ts` — **LEGACY / DEAD** (non importé mobile)

---

## 4. Design system

| Asset | Statut |
|-------|--------|
| `src/mobile-design/colors.ts` + `gradients` | **CANONICAL** (tokens Event OS) |
| `components/event-os-ui/*` | **CANONICAL** (shell RN porté depuis PhoneShell/TabBar/MotherCardItem) |
| `_ui-package/event-os-main/src/styles.css` | **LEGACY** (référence uniquement) |
| `components/Screen.tsx` + `PageHeader.tsx` | **LEGACY** (sous-écrans hub/auth/public — migration progressive) |

---

## 5. Providers & hooks UI

| Module | Statut |
|--------|--------|
| `contexts/AuthContext.tsx` | **CANONICAL** |
| `contexts/QueryProvider.tsx` | **CANONICAL** |
| `hooks/useResolvedNavigation.ts` | **CANONICAL** |
| `hooks/useOrganizerEvents.ts` | **CANONICAL** |
| `hooks/useExperienceHub.ts` | **CANONICAL** |
| `hooks/useWalletAccesses.ts` | **CANONICAL** |
| `_ui-package/.../lib/mock/invora.ts` | **DEAD** (jamais importé mobile) |

---

## 6. Mocks & données fictives

| Source | Statut |
|--------|--------|
| `_ui-package/event-os-main/src/lib/mock/invora.ts` | **DEAD** (package web) |
| `components/public/landing/VisualProof.tsx` (mockup marketing) | **ORPHAN** (landing publique uniquement) |
| Écrans tabs principaux | **CANONICAL** — aucun mock, empty states réels |

---

## 7. Routes publiques / auth (hors scope tabs)

| Zone | Statut |
|------|--------|
| `app/auth/*` | **CANONICAL** (inchangé) |
| `app/public/*` | **CANONICAL** (inchangé) |
| Deep links wallet/pass/ticket | **CANONICAL** |

---

## Synthèse

- **4 tabs + FAB** = expérience Event OS visible à l'ouverture d'Expo
- **Hub** = 13 sections navigables via `EventOsHubSectionNav`
- **Ancienne UI tabs** = remplacée (MotherCardPremiumCard, HomeMotherCardOnboarding, MotherCardStrip compte)
- **Package web** = référence design, **non copié** (impossible DOM → RN direct)
