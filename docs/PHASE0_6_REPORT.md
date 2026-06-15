# PHASE 0.6 REPORT — Hub Readiness & Mother Card OS

**Date :** 2025-06-01  
**Mission :** Transformer le Hub Mother Card en centre opérationnel événementiel — sans nouvelle feature métier, table, logique financière ni système.

---

## Verdict Phase 0.6

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 0.6 — HUB READINESS                                   ║
║  STATUT : ✅ CRITÈRES HUB ATTEINTS                           ║
║                                                              ║
║  0 écran stub · 0 section vide · 0 placeholder               ║
║  Navigation 12/12 · Données réelles sur tous les modules     ║
╚══════════════════════════════════════════════════════════════╝
```

| Critère de sortie | État |
|-------------------|------|
| 0 écran stub | ✅ |
| 0 section vide | ✅ |
| 0 écran placeholder | ✅ |
| 100 % sections alimentées données réelles | ✅ (2 partielles = lecture seule, pas stub) |
| Hub compréhensible sans tutoriel | ✅ Portail + nav horizontale |
| Navigation Hub complète | ✅ 12 sections |
| Mother Card Hub complet | ✅ |

---

## Sections Hub — synthèse

| Section | Réelles | Partielles | Stubs |
|---------|---------|------------|-------|
| Aperçu | ✅ | | |
| Invitations | ✅ | | |
| Billets | ✅ | | |
| Participants | ✅ | | |
| Badges | ✅ | | |
| Pass digitaux | ✅ | | |
| Équipe | ✅ | | |
| Scanner | ✅ | | |
| Wallet | ✅ | | |
| Partenaires | | 🟡 | |
| Statistiques | ✅ | | |
| Paramètres | | 🟡 | |
| **Total** | **10** | **2** | **0** |

**Partielles expliquées :**
- **Partenaires** — résumé campagnes/commissions réel ; pas de gestion partenaire complète (hors scope 0.6).
- **Paramètres** — affichage Mother Card réel + archivage ; pas d'édition inline (spec : pas de nouvelle logique).

---

## Données utilisées par module

| Module | Tables / RPC |
|--------|--------------|
| Invitations | `invitations`, `access_types`, `event_metrics` |
| Billets | `ticket_types`, `tickets`, `get_vendre_ticketing_analytics` |
| Participants | `access_types`, `invitations`, `universal_passes`, `events.access_types_config` |
| Badges | `team_badges`, `get_creative_studio` |
| Pass digitaux | `digital_passes`, `universal_passes`, `wallet_passes` |
| Équipe | `event-team.service` (RPC équipe existant) |
| Scanner | `event-scanner-share.service` |
| Wallet | `useExperienceHub` → finance / inviter / vendre RPC |
| Partenaires | `fetchEventPartnerSummary` |
| Statistiques | `useExperienceHub` agrégé |
| Paramètres | `events` + `rpcArchiveExperience` |
| Studio (hors nav) | `useCreativeStudio` / Creative Engine 033 |

**Aucun mock.** Service central : `hub-operations.service.ts`.

---

## Routes concernées

```
apps/mobile/app/(tabs)/evenements/[id]/
  index.tsx           ← portail (refonte)
  invitations.tsx     ← réel
  billets.tsx         ← réel
  participants.tsx    ← nouveau
  badges.tsx          ← nouveau
  pass-digitaux.tsx   ← nouveau
  equipe.tsx          ← HubScreenLayout
  scanner-share.tsx   ← HubScreenLayout
  wallet.tsx          ← HubScreenLayout
  partenaires.tsx     ← nav + HubScreenLayout
  statistiques.tsx    ← HubScreenLayout
  parametres.tsx      ← réel
  studio.tsx          ← hors nav (CTA paramètres/badges)
  _layout.tsx         ← routes enregistrées
```

**Composants ajoutés :** `HubScreenLayout`, `HubDataTable`, `HubPortalGrid`  
**Nav :** `lib/mother-card.ts` — 12 sections, partenaires intégré, supports retiré de la nav principale.

---

## Modifications code (résumé)

| Zone | Changement |
|------|------------|
| `hub-operations.service.ts` | Fetch opérationnel invitations, billets, participants, badges, passes, settings |
| `index.tsx` | Portail : hero + KPI + action + `HubPortalGrid` (suppression mega-dashboard) |
| 3 stubs remplacés | `invitations`, `billets`, `parametres` |
| 3 sections créées | `participants`, `badges`, `pass-digitaux` |
| Design uniforme | `HubScreenLayout` sur tous les écrans hub sauf studio |
| `MotherCardHubNav` | Ordre Phase 0.6 + filtre universe |
| `experience.service.ts` | `rpcArchiveExperience` pour archivage paramètres |

---

## Dette restante

| Item | Impact | Phase |
|------|--------|-------|
| Cloud `SUPABASE_SERVICE_ROLE_KEY` + `verify:create-experience` | **Bloque Phase 1** | PRE-1 |
| Paramètres édition inline | UX | 1+ |
| Studio → `HubScreenLayout` | Cohérence visuelle | 1 |
| Typecheck mobile pré-existant (team, scanner) | CI | 1 |
| 83 RPC non appelées client | Nettoyage | 1 |
| 10 routes redirect legacy | Suppression | 1 |

---

## Préparation Phase 1

Le Hub est prêt comme centre opérationnel. Phase 1 peut démarrer **après voyant Cloud VERT** (`npm run supabase:verify:create-experience` → OK).

Priorités Phase 1 post-hub :
1. Suppressions architecture morte (`DEPRECATED.md`)
2. Fusion resolvers hub action
3. Édition paramètres via RPC existante
4. Regénération types Supabase

---

## AUTORISATION PHASE 1

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 1 — CONSOLIDATION ARCHITECTURE                        ║
║  STATUT HUB : ✅ AUTORISÉ (critères 0.6 verts)               ║
║  STATUT GLOBAL : ⛔ INTERDITE (Cloud ROUGE)                  ║
╚══════════════════════════════════════════════════════════════╝
```

**Débloquer Phase 1 :**

```bash
# .env
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
npm run supabase:verify:create-experience
# → OK create_experience + publish_experience
```

---

## PHASE 1 — Liste exacte des suppressions définitives

*(À exécuter uniquement après Cloud VERT — source `DEPRECATED.md` + `PHASE0_5_REPORT.md`)*

### Suppressions fichiers

| Cible | Chemin | Raison |
|-------|--------|--------|
| Hook mort | `apps/mobile/hooks/usePublishExperience.ts` | Remplacé par `useCreateMotherCard` |
| Service mort | `apps/mobile/services/public-access.service.ts` | Remplacé par `digital-pass.service` |
| 21 composants orphelins | Voir `docs/DEPRECATED.md` § Composants | 0 imports actifs |
| 5 hooks morts | `usePartnerDashboard`, `useInviterQuote`, `useVendreQuote`, `useWalletAnalytics` | 0 imports |
| Nav morte | `components/experience-hub/ExperienceDashboardNav.tsx` | Remplacé `MotherCardHubNav` |

### Suppressions routes redirect legacy

| Route | Action |
|-------|--------|
| `create/access.tsx` | REMOVE Stack |
| `create/config.tsx` | REMOVE |
| `create/recap.tsx` | REMOVE |
| `auth/login.tsx` | REMOVE |
| `auth/register.tsx` | REMOVE |
| `(tabs)/parametres.tsx` | REMOVE |
| `(tabs)/partenaires.tsx` | REMOVE |
| `evenements/inviter.tsx` | REMOVE |
| `evenements/vendre.tsx` | REMOVE |

### Unifications

| Cible | Action |
|-------|--------|
| `event-hub-action.ts` + `event-next-action.ts` | Fusionner en un resolver |
| Web `upsert_event_design_identity` | Migrer creative engine 033 |
| `npm run supabase:types` | Regénérer post-cloud |
| Mocks finance résiduels | Supprimer `finance-mock.ts` paths |

### RPC / backend

| Cible | Action |
|-------|--------|
| `validate_access_scan_temp` | DELETE si confirmé 0 usage cloud |
| 83 RPC non appelées | Audit + suppression progressive |

---

## Conclusion

Phase 0.6 a transformé le Hub Mother Card en **centre opérationnel événementiel** : 12 sections navigables, données Supabase réelles, design uniforme, index portail sans duplication.

**Prochaine étape recommandée :** valider le cloud, puis lancer **PHASE 1 — CONSOLIDATION ARCHITECTURE** avec la liste de suppressions ci-dessus.
