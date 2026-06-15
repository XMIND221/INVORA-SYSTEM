# SCALABILITY PRODUCT AUDIT — INVORA V1

**Date :** 2025-06-01  
**Horizons :** 10K · 100K · 1M utilisateurs

---

## Synthèse

| Horizon | Risque principal | Sévérité |
|---------|------------------|----------|
| 10K | Hub index perf + RPC passport | P1 |
| 100K | 197 RPCs + SECURITY DEFINER + web/mobile drift | P0 |
| 1M | Analytics AsyncStorage + identity modération + multi-tenant | P0 |

---

## 1. À 10 000 utilisateurs

### Problèmes probables

| # | Domaine | Problème |
|---|---------|----------|
| 1 | Hub index | 7 widgets + queries par ouverture hub |
| 2 | Passport RPC | 4 COUNT queries par load compte |
| 3 | Organizer events list | Pas de pagination visible |
| 4 | Scanner offline | AsyncStorage sync sans conflict resolution documentée |
| 5 | Public profile | Slug collision non gérée UX |

### Ce qui tient
- Supabase RLS (si correctement configuré)
- React Query cache par eventId
- Hub modules paginés (tables)

**Actions avant 10K : P1** — pagination liste, lazy load hub index

---

## 2. À 100 000 utilisateurs

### Architecture

| # | Problème | Impact |
|---|----------|--------|
| 1 | **~197 RPCs** | Surface maintenance, versioning |
| 2 | **Web 9-param vs mobile 16-param** `create_experience` | Divergence données |
| 3 | **3 pass stacks** (wallet, digital, universal) | Confusion ops + migrations |
| 4 | **SECURITY DEFINER** RPCs | Audit sécurité obligatoire |
| 5 | **analytics_events** sous-utilisé | Décisions produit aveugles |
| 6 | Mobile analytics = AsyncStorage | Pas de funnel centralisé |

### Produit

| # | Problème |
|---|----------|
| 1 | Pas de rate limit UI envoi invitations |
| 2 | Distribution manuelle ne scale pas |
| 3 | Support client : 12 hub modules = tickets complexes |
| 4 | Identity publique sans modération |

### Infra (hypothèses)
- Supabase connection pooling — OK si configuré
- Storage covers — coût linéaire
- Edge functions non uniformisées

**Actions avant 100K : P0** — RPC audit, web/mobile canon, analytics pipeline

---

## 3. À 1 000 000 utilisateurs

### Bloquants potentiels launch Apple/enterprise

| # | Domaine | Problème |
|---|---------|----------|
| 1 | Multi-région | Pas de stratégie data residency documentée |
| 2 | Identity | Profils publics à modérer à scale |
| 3 | Passeport | COUNT queries → matérialized views requis |
| 4 | Event OS | Client-side intelligence ne scale pas |
| 5 | Offline scanner | Sync conflicts à volume |
| 6 | Payment/finance | Stripe ? — non audité mobile |
| 7 | CDN assets variants | Creative assets generation |
| 8 | Search global | Absent (events, passes, people) |

### Décisions actuelles qui deviennent toxiques

1. **Hub index = dashboard client lourd** → doit devenir server-driven summary
2. **Wizard 8 steps synchrone** → async jobs publish + notification
3. **Terminologie wallet triple** → support impossible à 1M users
4. **Stub CTAs** (Apple Wallet) → review rejection + trust loss
5. **Landing stats fake** → legal/marketing risk
6. **Phase 4A mobile-only identity** → 50% plateforme sans ID
7. **197 RPCs sans catalog** → onboarding dev impossible

---

## 4. Matrice décision → problème futur

| Décision actuelle | 10K | 100K | 1M |
|-------------------|-----|------|-----|
| Event OS on index | ⚠️ | ❌ | ❌ |
| 12 hub modules | ✅ | ⚠️ | ⚠️ |
| Mother Card wizard | ✅ | ⚠️ | ⚠️ |
| 3 wallet concepts | ⚠️ | ❌ | ❌ |
| AsyncStorage analytics | ✅ | ⚠️ | ❌ |
| Public profile sans mod | ✅ | ⚠️ | ❌ |
| create_experience drift | ⚠️ | ❌ | ❌ |

---

## 5. Scalabilité premium (perception)

À 1M users, **premium = performance + cohérence** :
- Hub ouverture < 1s
- Pass lookup < 500ms
- Zero « Prochainement » alerts
- Stats réelles partout

**Aujourd’hui : non prêt.**

---

## Recommandations scalabilité (audit)

1. **P0** — Canon unique create_experience web/mobile
2. **P0** — Server-driven hub summary (remplacer 5 widgets client)
3. **P0** — Analytics pipeline unifié (remplacer AsyncStorage)
4. **P1** — Pagination + search toutes listes
5. **P1** — Passport matérialized / cache
6. **P1** — RPC catalog + deprecation policy
7. **P2** — Multi-region playbook
