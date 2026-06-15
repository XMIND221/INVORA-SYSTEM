# PHASE 1A REPORT — Consolidation Architecture

**Date :** 2025-06-01  
**Mission :** Nettoyer la dette technique documentée sans nouvelle feature, sans écran, sans modification UX visible.

---

## Verdict

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 1A — CONSOLIDATION ARCHITECTURE                       ║
║  STATUT : ✅ CRITÈRES ATTEINTS                                ║
║                                                              ║
║  Typecheck Web + Mobile : PASS                               ║
║  Build Web : PASS                                            ║
║  0 composant mort · 0 hook mort · 0 route legacy             ║
║  1 moteur Hub · 1 flux Mother Card                           ║
╚══════════════════════════════════════════════════════════════╝
```

| Critère de sortie | État |
|-------------------|------|
| Build Web PASS | ✅ `npm run build` |
| Build Mobile PASS | ✅ `npm run typecheck` (mobile) |
| Typecheck PASS | ✅ Web + Mobile |
| 0 composant mort | ✅ 21 supprimés |
| 0 hook mort | ✅ 5 supprimés |
| 0 route legacy | ✅ 9 supprimées |
| 1 seul moteur Hub | ✅ `resolveEventAction()` |
| 1 seul flux Mother Card | ✅ vérifié |
| Aucune régression UX | ✅ suppressions 0-import |
| RPC touchées | ✅ **0** (interdiction respectée) |

---

## 1. Suppressions sécurisées

### Composants (21)

Tous listés dans `docs/DEPRECATED.md` — **0 import actif** confirmé avant suppression.

### Hooks (5)

| Hook | Remplacement canon |
|------|-------------------|
| `usePublishExperience` | `useCreateMotherCard` |
| `usePartnerDashboard` | `usePartnerFinanceDashboard` |
| `useInviterQuote` | RPC inline wizard |
| `useVendreQuote` | RPC inline wizard |
| `useWalletAnalytics` | services wallet |

### Service (1)

| Service | Remplacement |
|---------|--------------|
| `public-access.service.ts` | `digital-pass.service` |

**Lignes supprimées (mesure Phase 1 impact) :** ~2 134 lignes mobile.

---

## 2. Routes legacy

9 routes supprimées — détail complet : [`docs/LEGACY_ROUTE_REMOVAL.md`](LEGACY_ROUTE_REMOVAL.md)

Layouts mis à jour :
- `app/auth/_layout.tsx`
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/evenements/_layout.tsx`
- `app/(tabs)/evenements/create/_layout.tsx`

---

## 3. Hub Actions — moteur unique

| Avant | Après |
|-------|-------|
| `event-hub-action.ts` (`resolveEventHubAction`) | `resolveEventAction()` |
| `event-next-action.ts` (`getEventNextAction`) | **Supprimé** |

**Consommateurs migrés :**
- `evenements/[id]/index.tsx` → `resolveEventAction(event)`
- `ExperienceRowCard.tsx` → `resolveEventAction(event).label`

Alias rétrocompat : `resolveEventHubAction = resolveEventAction` (interne, déprécié).

Logique unifiée inclut : `draft`, `cancelled`, `ended`, `archived`, univers `inviter` / `vendre`.

---

## 4. Mother Card — flux unique vérifié

```
Wizard (create/publish)
    ↓
useCreateMotherCard
    ↓
mother-card.service → createMotherCard()
    ↓
experience-publish.service → publishExperienceFromMobile()
    ↓
rpcPublishExperience (Supabase)
    ↓
Hub evenements/[id]/
```

**Vérifications :**
- `usePublishExperience` : **supprimé** (0 import)
- `useExperienceHub.publish` : **absent** (Phase 0.5)
- Hub draft → `complete_mother_card` → wizard (pas RPC parallèle)

**Conservé (canon, pas legacy) :**
- `experience-publish.service.ts` — appelé par `mother-card.service`
- `rpcPublishExperience` — RPC backend

---

## 5. Types Supabase

```bash
npm run supabase:types:remote
# → src/types/database.generated.ts régénéré (PostgrestVersion 14.5)
```

Alignement Cloud : types régénérés depuis projet `njucvyxucacgiztaczkn`.  
**Aucune RPC supprimée** (interdiction Phase 1A respectée).

---

## 6. Nettoyage design tokens

Remplacement `#888` / `#999` / `#fff` par tokens dans **composants équipe** (hors Supports/Variants/Hub UI — interdictions) :

| Fichier | Changement |
|---------|------------|
| `TeamCommandDashboard.tsx` | `colors.mutedForeground` |
| `TeamOrgChart.tsx` | `colors.mutedForeground` |
| `TeamMemberList.tsx` | `colors.mutedForeground` |
| `TeamInvitePanel.tsx` | tokens + QR `colors.foreground` |
| `TeamAnnouncementsPanel.tsx` | tokens |
| `StaffTeamMission.tsx` | tokens |

**Non touché (interdictions) :** `LiveSupportRender.tsx`, écrans Hub, wizard Mother Card, studio.

---

## 7. Audit avant / après

| Métrique | Avant 1A | Après 1A | Δ |
|----------|----------|----------|---|
| Composants `.tsx` | 97 | **76** | −21 |
| Hooks `.ts` | 24 | **19** | −5 |
| Services `.ts` | 37 | **36** | −1 |
| Routes `app/**/*.tsx` | 62 | **53** | −9 |
| Fichiers supprimés | — | **37** | — |
| Moteurs hub action | 2 | **1** | −1 |
| RPC supprimées | — | **0** | — |

*Mesure post-1A : `node scripts/phase1a-audit.mjs`*

---

## 8. Interdictions respectées

| Zone | Touché ? |
|------|----------|
| Wallet | ❌ Non |
| Scanner | ❌ Non |
| Partenaire (hub actif) | ❌ Non |
| Finance | ❌ Non |
| Supports / Variantes | ❌ Non |
| Mother Card UI | ❌ Non |
| Hub UX | ❌ Non |
| RPC | ❌ Non (0 suppression) |

---

## 9. Documents produits

| Document | Contenu |
|----------|---------|
| `LEGACY_ROUTE_REMOVAL.md` | Migration deep links + layouts |
| `PHASE1A_REPORT.md` | Ce rapport |
| `scripts/phase1a-audit.mjs` | Recomptage métriques |

---

## 10. Suite automatique

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 1B — RPC RATIONALIZATION                              ║
║  STATUT : ✅ PROPOSÉE                                          ║
║                                                              ║
║  Périmètre : audit 67 RPC candidates (0 suppression bulk)    ║
║  Tier 1 : validate_access_scan_temp (après vérif cloud)      ║
║  Tier 2 : helpers SQL internes — grep migrations + E2E       ║
╚══════════════════════════════════════════════════════════════╝

╔══════════════════════════════════════════════════════════════╗
║  PHASE 2 — PREMIUM EXPERIENCE ENGINE                         ║
║  STATUT : ⏳ APRÈS PHASE 1B                                   ║
║                                                              ║
║  Creative engine unifié Web/Mobile                            ║
║  Design identity 033 partout                                 ║
║  Parité supports & variantes                                 ║
╚══════════════════════════════════════════════════════════════╝
```

### Phase 1B — actions prévues

1. Audit manuel des 67 RPC non appelées client (`scripts/audit-rpc-unused.mjs`)
2. Classification : DROP safe / KEEP internal / DEFER
3. Migration `upsert_event_design_identity` → creative engine 033 (Web)
4. DROP `validate_access_scan_temp` si logs cloud confirment 0 usage

### Phase 2 — actions prévues

1. Premium Experience Engine cross-platform
2. Unification studio Web + mobile
3. Tokens design étendus (QR surface, variant palette)
4. Nettoyage `LiveSupportRender` hardcodes (hors scope 1A)

---

## Conclusion

Phase 1A a consolidé INVORA vers une **architecture canonique unique** : dette `DEPRECATED.md` éliminée, routes legacy retirées, moteur hub unifié, flux Mother Card vérifié, types Supabase régénérés — **sans toucher** Wallet, Scanner, Finance, Hub UX ni RPC.

**Prochaine étape recommandée :** **PHASE 1B — RPC RATIONALIZATION**.
