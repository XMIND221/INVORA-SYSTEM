# PHASE 0 — Rapport final

**Date :** 2026-06-01  
**Mission :** Gel fonctionnel & assainissement architecture — **aucune nouvelle feature**

---

## Critères de sortie

| Critère | Statut | Détail |
|---------|--------|--------|
| `npm run typecheck` (root) | ✅ **0 erreur** | `tsc -b --noEmit` exit 0 |
| `npm run typecheck` (mobile) | ✅ **0 erreur** | `apps/mobile` exit 0 |
| Build Web (`npm run build`) | ✅ **PASS** | Vite + tsc |
| Build Expo web (`expo export --platform web`) | ✅ **PASS** | `apps/mobile` |
| Zéro import mort | 🟡 **21 orphelins documentés** | Non supprimés (règle Phase 0) |
| Zéro route fantôme | 🟡 **10 redirects documentés** | LEGACY, REMOVAL_CANDIDATE |
| Zéro composant orphelin | 🟡 **21 listés** | `DEPRECATED.md` |
| Zéro duplication critique | 🟡 **9 identifiées** | `DUPLICATIONS.md` |
| Documentation architecture | ✅ | 11 documents créés |
| Migrations Cloud alignées | ❌ **NON VÉRIFIÉ** | `.env` manquant — voir `MIGRATION_STATUS.md` |

### Verdict Phase 0

**Partiellement atteint.** Code compile et build proprement. Dette inventoriée et taguée. Cloud migrations et suppression physique reportées Phase 1.

---

## Métriques

| Métrique | Valeur |
|----------|--------|
| Composants mobile total | 93 |
| Composants utilisés | 72 (77%) |
| Composants orphelins | 21 (23%) |
| Hooks total | 25 |
| Hooks orphelins | 5 |
| Services total | 28 |
| Services morts (runtime) | 1 (`public-access.service`) |
| Routes fichiers | ~51 |
| Routes LEGACY / REMOVAL | 10 |
| Duplications critiques | 9 |
| Erreurs TS corrigées Phase 0 | 0 (déjà vert en entrée) |
| Fichiers @deprecated tagués | 13 |
| Documents produits | 11 |

---

## Livrables documentation

| Document | Contenu |
|----------|---------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Hiérarchie produit canon |
| [DEPRECATED.md](./DEPRECATED.md) | Registre code mort |
| [DEPENDENCY_MAP.md](./DEPENDENCY_MAP.md) | Écrans → hooks → services → RPC |
| [DUPLICATIONS.md](./DUPLICATIONS.md) | 9 systèmes parallèles |
| [ROUTES.md](./ROUTES.md) | Carte ACTIVE/LEGACY/STUB |
| [MOTHER_CARD_AUDIT.md](./MOTHER_CARD_AUDIT.md) | Audit Mother Card |
| [MIGRATION_STATUS.md](./MIGRATION_STATUS.md) | 35 migrations locales, Cloud TBD |
| [DESIGN_DEBT.md](./DESIGN_DEBT.md) | Hardcodes + tokens |
| [PERFORMANCE_AUDIT.md](./PERFORMANCE_AUDIT.md) | React Query + hub load |
| [SECURITY_MAP.md](./SECURITY_MAP.md) | Tables audit + gaps mobile |
| [PHASE0_REPORT.md](./PHASE0_REPORT.md) | Ce rapport |

---

## État par domaine

### Mother Card
- Concept ✅ | Double publish path 🟡 | Web RPC désaligné ❌

### Wallet
- Onglet canon ✅ | Finance parallèle 🟡 | Fusion UI incomplète

### Hub
- Structure routes ✅ | Stubs invitations/billets/paramètres | Index surchargé

### Design System
- Tokens centralisés ✅ | Hardcodes `#888` équipe ❌ | 21 composants morts

### Supabase
- 35 migrations locales ✅ | 033/034 Cloud **à confirmer** | Script verify bloqué sans `.env`

### Sécurité
- Tables audit backend ✅ | Mobile lit peu | `scanner_security_events` ignoré UI

---

## Actions réalisées Phase 0

1. ✅ Inventaire complet (composants, hooks, routes, services)
2. ✅ Vérification typecheck root + mobile
3. ✅ Vérification build web + expo export web
4. ✅ `@deprecated` sur 7 composants + 5 hooks + 1 service critiques
5. ✅ Documentation 11 fichiers
6. ❌ Suppression physique (interdit Phase 0)
7. ❌ Vérification Cloud (credentials manquants)

---

## PHASE 1 — Consolidation architecture (proposition automatique)

> **Démarrer uniquement après :** `supabase db push` + `verify-create-experience-rpc` OK.

### Sprint 1 — Suppression safe (P0)

| # | Tâche | Fichiers |
|---|-------|----------|
| 1.1 | DELETE composants @deprecated (21) | voir `DEPRECATED.md` |
| 1.2 | DELETE hooks morts (5) | `usePublishExperience`, etc. |
| 1.3 | DELETE `public-access.service.ts` | |
| 1.4 | REMOVE routes redirect du Stack | `access`, `config`, `recap`, `login`, `register`… |
| 1.5 | DELETE `ExperienceDashboardNav.tsx` | |

### Sprint 2 — Unification logique (P0)

| # | Tâche |
|---|-------|
| 2.1 | Fusionner `event-hub-action` + `event-next-action` |
| 2.2 | Supprimer `useExperienceHub.publish` ou aligner sur Mother Card unique |
| 2.3 | Renommer `useCreateExperience` → `useStartCreateFlow` |
| 2.4 | Renommer route `publish` → `mother-card` |

### Sprint 3 — Alignement backend (P0)

| # | Tâche |
|---|-------|
| 3.1 | Appliquer migrations 033+034 Cloud |
| 3.2 | Aligner `src/services/events.service.ts` sur RPC 16-param |
| 3.3 | Exécuter `verify-create-experience-rpc.mjs` — documenter OK |

### Sprint 4 — Hub allégement (P1)

| # | Tâche |
|---|-------|
| 4.1 | Réduire `evenements/[id]/index` < modules essentiels |
| 4.2 | Ajouter `partenaires` à `MOTHER_CARD_HUB_SECTIONS` |
| 4.3 | `MotherCardHubNav` sur `partenaires.tsx` |

### Sprint 5 — Design debt batch (P1)

| # | Tâche |
|---|-------|
| 5.1 | Remplacer `#888`/`#999` dans `team/*` |
| 5.2 | Tokens sémantiques success/warning/error |

### Critères de sortie Phase 1

- [ ] 0 fichier dans `DEPRECATED.md` (tous supprimés ou rewired)
- [ ] 0 route REMOVAL_CANDIDATE dans le Stack
- [ ] 1 seul chemin Mother Card publication
- [ ] Cloud migrations 034 confirmées
- [ ] Web `create_experience` aligné mobile

---

## Commandes de validation (reproductibles)

```bash
# Root
npm run typecheck
npm run build

# Mobile
cd apps/mobile && npm run typecheck
npx expo export --platform web

# Cloud (nécessite .env)
npm run supabase:db:push
npm run supabase:verify:create-experience
```

---

## Conclusion

INVORA est **stable à la compilation** et **documenté architecturalement**. La dette est **quantifiée et taguée**, pas encore **éliminée**. La Phase 1 peut démarrer dès confirmation migrations Cloud.

**Blocant unique avant Phase 1 :** aligner Supabase Cloud (033/034) + fournir credentials pour vérification automatisée.
