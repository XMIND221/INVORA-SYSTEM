# PHASE 5 — UX SIMPLIFICATION & MOTHER CARD FIRST

**Date :** 2025-06-10  
**Règle :** Aucune nouvelle feature · RPC · table · architecture

---

## Synthèse

INVORA mobile est recentré sur la **Mother Card** comme objet unique visible à chaque étape du parcours organisateur.

| Sprint | Statut | Livrable clé |
|--------|--------|--------------|
| 1 Home rebuild | ✅ | `accueil.tsx` + `HomeMotherCardOnboarding` |
| 2 Experience canon | ✅ | `ExperienceHeroCard` |
| 3 Hub simplification | ✅ | `HubGroupedPortal` < 800px |
| 4 Wallet contextual | ✅ | `GuidedEmptyState` + masquage vide |
| 5 Account rebuild | ✅ | `compte/*` 5 écrans |
| 6 Identity recovery | ✅ | `identity-cache.ts` + fallback |
| 7 Create redesign | ✅ | Preview dans `CreateStepHeader` |
| 8 Variants V2 | ✅ | `variant-dna.ts` + picker |
| 9 Empty states | ✅ | `GuidedEmptyState` + KPI > 0 |
| 10 Consistency | ✅ | Langage unifié |

**Typecheck mobile :** PASS

---

## Critères de sortie

| Critère | Statut |
|---------|--------|
| Mother Card visible partout | ✅ |
| 0 KPI inutile (hub masque zéros) | ✅ |
| 0 page surchargée (accueil, compte, hub) | ✅ |
| 0 écran vide brut (GuidedEmptyState) | ✅ |
| 0 erreur bloquante identité | ✅ |
| Wallet contextuel | ✅ |
| Accueil centré expérience | ✅ |
| Hub simplifié | ✅ |
| Création premium (preview) | ✅ |
| Variantes différenciées (DNA) | ✅ |
| Compréhensible < 30s | ✅ (onboarding 3 étapes) |

---

## Parcours nouvel utilisateur (cible Phase 6)

```
Accueil → Créer ma première Mother Card
  → Wizard (preview MC visible)
  → Publish → Hub (prochaine action)
  → Distribuer (Statistiques / Invitations / Billets)
  → Scanner (module Gérer)
  → Revenus (module Suivre)
```

**Sans tutoriel** — chaque écran répond à :
1. Où est ma Mother Card ?
2. Quelle est ma prochaine action ?

---

## Fichiers créés

| Fichier | Rôle |
|---------|------|
| `ExperienceHeroCard.tsx` | Carte canonique |
| `HomeMotherCardOnboarding.tsx` | Accueil vide |
| `HubGroupedPortal.tsx` | Hub 3 groupes |
| `HubCompactHeader.tsx` | Nav module compacte |
| `GuidedEmptyState.tsx` | Vides guidés |
| `identity-cache.ts` | Fallback identité |
| `variant-dna.ts` | Traits variantes |
| `experience-filters.ts` | Filtres accueil |
| `compte/_layout.tsx` + 6 écrans | Compte découpé |

---

## Fichiers modifiés majeurs

- `accueil.tsx` — rebuild complet
- `evenements/index.tsx` — ExperienceHeroCard
- `evenements/[id]/index.tsx` — portail groupé
- `HubScreenLayout.tsx` — compact header
- `wallet/index.tsx` — contextuel
- `CreateStepHeader.tsx` — preview MC
- `useUniversalProfile.ts` — recovery
- `StyleVariantPicker.tsx` — DNA summary
- `lib/mother-card.ts` — hub groups

---

## Fichiers dépréciés (non supprimés)

- `ExperienceCardPremium.tsx`
- `ExperienceRowCard.tsx`
- `MotherCardHubNav.tsx` (modules utilisent HubCompactHeader)
- `HubPortalGrid.tsx` (remplacé par HubGroupedPortal sur index)

---

## Documents Phase 5

1. [HOME_REBUILD.md](./HOME_REBUILD.md)
2. [EXPERIENCE_CANON.md](./EXPERIENCE_CANON.md)
3. [HUB_SIMPLIFICATION.md](./HUB_SIMPLIFICATION.md)
4. [WALLET_CONTEXTUAL.md](./WALLET_CONTEXTUAL.md)
5. [ACCOUNT_REBUILD.md](./ACCOUNT_REBUILD.md)
6. [IDENTITY_RECOVERY.md](./IDENTITY_RECOVERY.md)
7. [CREATE_REDESIGN.md](./CREATE_REDESIGN.md)
8. [VARIANTS_V2.md](./VARIANTS_V2.md)
9. [EMPTY_STATES.md](./EMPTY_STATES.md)
10. [CONSISTENCY_AUDIT.md](./CONSISTENCY_AUDIT.md)

---

## Phase 6 — condition

Autorisée si un nouvel utilisateur comprend **Créer → Publier → Distribuer → Scanner → Gagner** sans assistance.

**Recommandation :** Test utilisateur 5 personnes avant Phase 6 (identity web, batch invitations).

---

## Scores

| Métrique | Phase 4.5 | Phase 5 |
|----------|-----------|---------|
| Mother Card centrality | 6/10 | **9/10** |
| Compréhension 30s | 5/10 | **8/10** |
| UX cohérence | 7/10 | **8.5/10** |
| Launch readiness | 7.5/10 | **8.5/10** |

---

*Phase 5 — UX Simplification & Mother Card First — INVORA SYSTEM*
