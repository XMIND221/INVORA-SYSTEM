# PHASE 4 — NETWORK EFFECT & ECOSYSTEM

**Date :** 2025-06-01  
**Mission :** Transformer INVORA d'un Event Operating System vers un **écosystème événementiel connecté** — sans refonte architecture, en s'appuyant sur Mother Card, Hub, Wallet, Scanner et Intelligence existants.

> **Note nomenclature :** `PHASE4_VENDRE_ENGINE.md` (racine) = billetterie historique. Ce document = **Phase 4 réseau & écosystème** (produit).

---

## Vision

```
Aujourd'hui                          Demain
──────────                           ──────
Utilisateur ouvre INVORA             Utilisateur vit dans INVORA
pour UN événement                    entre les événements

Mother Card = centre                 Mother Card = nœud
Hub = pilotage                       Hub = une expérience dans le graphe
Wallet = accès                       Wallet + Passeport = identité mobile
```

**Effet réseau :** chaque événement, scan, invitation, commission et badge enrichit le profil universel, le graphe de contacts et la réputation — rendant la plateforme plus précieuse à mesure qu'elle grandit.

---

## Contraintes absolues

| Règle | Détail |
|-------|--------|
| Aucune refonte architecture | Étendre `profiles`, RPC existantes, services canon |
| Sources de vérité | `docs/CANONICAL_SOURCES.md` inchangées |
| Calculs métier | RPC / triggers uniquement |
| Mother Card / Hub UX | Intacts — écosystème = couches **au-dessus** |
| Wallet / Scanner / Finance | Intacts — alimentent le passeport et la réputation |

---

## Cartographie — existant vs Phase 4

| Pilier Phase 4 | Fondation existante | Maturité | Gap principal |
|----------------|---------------------|----------|---------------|
| **1. Universal Profile** | `profiles`, `user_roles`, `event_roles`, migration 021, `RoleContext`, `InvoraSpaces` | 🟢 Fort | Pas de profil public ni identité cross-event unifiée |
| **2. Event Passport** | `wallet_access_unified`, `wallet_activity_logs`, `get_wallet_activity_timeline`, `universal_passes`, `digital_passes`, `team_badges` | 🟡 Partiel | Agrégation user-level absente |
| **3. Smart Contact Graph** | `partner_attributions`, `invitations`, `staff_invitations`, `link_guest_accesses_to_user` | 🔴 Faible | Pas de graphe explicite |
| **4. Event Discovery** | `events.visibility`, `get_event_by_slug_or_id`, landing publique | 🔴 Faible | Pas de feed / recommandations |
| **5. Partner Marketplace** | `partners`, `partner_campaigns`, `get_partner_dashboard`, commissions | 🟡 Partiel | Pas de catalogue / classement |
| **6. Team Marketplace** | `team_members`, `team_attendance`, `team_badges`, migration 028 | 🟡 Partiel | Pas de réputation staff globale |
| **7. Achievements** | `team_badges` (credentials événement) | 🔴 Absent | Pas de gamification user-level |
| **8. Reputation Engine** | Signaux dispersés (scans, attendance, ledger) | 🔴 Absent | Pas de score calculé |
| **9. INVORA ID** | `profiles.id`, `partner_profiles.display_id` (partenaire seul) | 🔴 Absent | Pas de QR personnel / profil public |
| **10. Ecosystem Analytics** | `event_metrics`, `analytics_events`, `auth_sessions` | 🟡 Partiel | Pas de métriques plateforme / rétention |

---

## Architecture cible (extension, pas refonte)

```
                    ┌─────────────────────────────────────┐
                    │         INVORA ID (pilier 9)        │
                    │   slug · QR · carte numérique       │
                    └─────────────────┬───────────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        │                             │                             │
┌───────▼────────┐          ┌─────────▼─────────┐         ┌────────▼────────┐
│ Universal      │          │ Event Passport    │         │ Smart Contact   │
│ Profile (1)    │◄────────►│ (2)               │◄───────►│ Graph (3)       │
│ user_roles     │          │ wallet + passes   │         │ edges from      │
│ InvoraSpaces   │          │ badges + history  │         │ invites/partner │
└───────┬────────┘          └─────────┬─────────┘         └────────┬────────┘
        │                             │                             │
        └──────────────┬──────────────┴──────────────┬──────────────┘
                       │                             │
              ┌────────▼────────┐            ┌────────▼────────┐
              │ Reputation (8)  │            │ Achievements (7)│
              │ scores par rôle │            │ badges user     │
              └────────┬────────┘            └────────┬────────┘
                       │                             │
     ┌─────────────────┼─────────────────────────────┼─────────────────┐
     │                 │                             │                 │
┌────▼─────┐    ┌──────▼──────┐              ┌───────▼──────┐   ┌──────▼──────┐
│Discovery │    │ Partner     │              │ Team         │   │ Ecosystem   │
│ (4)      │    │ Marketplace │              │ Marketplace  │   │ Analytics   │
│          │    │ (5)         │              │ (6)          │   │ (10)        │
└──────────┘    └─────────────┘              └──────────────┘   └─────────────┘
                       │                             │
              Mother Card · Hub · Wallet · Scanner · Intelligence (inchangés)
```

---

## Pilier 1 — Universal Profile

### Comportement cible

Un utilisateur = **une identité**, plusieurs **contextes** par événement :

| Contexte | Source actuelle | Extension |
|----------|-----------------|-----------|
| Participant | `user_roles`, wallet accesses | Inchangé |
| Organisateur | `event_roles.owner`, `events.organizer_id` | Agrégé dans profil |
| Partenaire | `partners.user_id` | Lien profil ↔ partenaire |
| Staff | `team_members.user_id` | Historique cross-event |
| Scanner | `event_roles.scanner`, permissions | Capability, pas espace séparé |

### Extension technique

- **Étendre** `profiles` : `display_name`, `avatar_url`, `city`, `bio`, `public_profile_enabled`
- **RPC** : `get_universal_profile(p_user_id)` — fusionne `profiles` + `user_roles` + counts (events organized, attended, partner status)
- **UI** : enrichir `/(tabs)/compte` — pas de nouvel onglet racine
- **Canon** : `permissions.service.ts` + `RoleContext` restent la source navigation

---

## Pilier 2 — Universal Event Passport

### Comportement cible

Passeport INVORA = **timeline vie événementielle** de l'utilisateur :

| Section | Source données |
|---------|----------------|
| Événements participés | `wallet_access_unified` + `universal_passes` |
| Événements organisés | `events` where `organizer_id` |
| Badges | `team_badges` (staff) + futur `user_achievements` |
| Pass digitaux | `digital_passes`, `universal_passes` |
| Wallet | `get_wallet_activity_timeline` |
| Statuts | `event_roles`, `team_members.status` |

### Extension technique

- **RPC** : `get_user_event_passport(p_user_id, p_limit, p_offset)` — agrégation server-side (pas de calcul React)
- **Réutiliser** : `wallet-activity.service.ts`, `hub-operations.service.ts` (lecture seule)
- **UI** : nouvelle section dans `/(tabs)/compte` ou sous-route `/(tabs)/compte/passeport` (masquée tab bar)
- **Ne pas** dupliquer `useWalletHistory` client-derived — basculer sur RPC timeline + passport

---

## Pilier 3 — Smart Contact Graph

### Comportement cible

Graphe automatique à partir des interactions réelles :

| Arête | Déclencheur existant |
|-------|---------------------|
| Participant ↔ Organisateur | `invitations`, `tickets`, scan validé |
| Organisateur ↔ Partenaire | `partner_attributions`, `partner_commission_ledger` |
| Staff ↔ Organisateur | `team_members`, `staff_invitations` |
| Participant ↔ Participant | co-présence scan même event (dérivé `scans`) |

### Extension technique

- **Table** : `user_contact_edges` (migration 036)
  - `user_id`, `contact_user_id`, `edge_type`, `event_id`, `strength`, `last_interaction_at`
- **Triggers** : sur `scans`, `partner_attributions`, `team_members` (insert/update)
- **RPC** : `get_user_contact_graph(p_user_id, p_limit)`
- **Privacy** : opt-in `profiles.contact_graph_enabled` — pas d'exposition sans consentement

---

## Pilier 4 — Event Discovery

### Comportement cible

Découverte intelligente basée sur :

| Signal | Source |
|--------|--------|
| Historique | passport participations |
| Ville | `profiles.city`, `events.location` |
| Catégories | `events.creative_category` |
| Réseau | contact graph (organisateurs connus) |
| Intérêts | `analytics_events` impressions/clicks |

### Extension technique

- **RPC** : `list_discoverable_events(p_user_id, p_city, p_limit)` — query `events` WHERE `visibility = 'public'` AND `status IN ('published','live')`
- **Score** : fonction SQL `score_event_relevance(user, event)` — pas de ML Phase 4.0
- **UI** : section « Pour vous » sur `/(tabs)/accueil` — pas de nouvel onglet
- **Log** : `analytics_events` name `discovery.impression` / `discovery.click`

---

## Pilier 5 — Partner Marketplace

### Comportement cible

Organisateurs découvrent partenaires performants :

| Donnée | Source |
|--------|--------|
| Classement | `partner_commission_ledger` agrégé |
| Spécialités | `partners.category` + historique campagnes |
| Résultats | `partner_attributions.conversions` |

### Extension technique

- **Étendre** `partners` : `specialties[]`, `featured_rank`, `marketplace_visible`
- **RPC** : `list_marketplace_partners(p_category, p_city, p_limit)`
- **UI** : section dans Hub `partenaires` + accueil organisateur — **ne pas** refondre `experience-partner.service.ts`
- **Canon** : commissions restent `partner.service.ts` + RPC existantes

---

## Pilier 6 — Team Marketplace

### Comportement cible

Staff (scanner, photo, sécurité, accueil, technique) construit une **réputation portable**.

| Rôle | Signal réputation |
|------|-------------------|
| Scanner | `scans` validés, `scanner_security_events` |
| Staff général | `team_attendance`, `team_shifts` |
| Tous | `team_badges` count, events servis |

### Extension technique

- **Table** : `staff_marketplace_profiles` (migration 037) liée `profiles.id`
  - `skills[]`, `availability`, `reputation_score`, `events_completed`
- **RPC** : `get_staff_marketplace_profile`, `list_marketplace_staff(p_skill, p_city)`
- **UI** : accessible depuis Hub `équipe` → « Trouver du staff » (CTA secondaire)
- **Réutiliser** : `event-team.service.ts`, migration 028

---

## Pilier 7 — Achievements

### Comportement cible

Badges utilisateur débloqués par l'activité réelle :

| Exemple | Déclencheur |
|---------|-------------|
| 100 invités | `event_metrics.invitations_sent` cumulé organisateur |
| 1000 scans | `scans` count scanner role |
| 10 événements créés | `events` count organizer |
| Top partenaire | percentile `partner_commission_ledger` |
| Scanner expert | scans + denied rate bas |

### Extension technique

- **Tables** : `achievement_definitions`, `user_achievements` (migration 037)
- **RPC** : `get_user_achievements`, `check_and_grant_achievements` (appelé par cron ou trigger)
- **UI** : section Passeport + notification via `notifications` existant
- **Distinction** : `team_badges` = credential événement · `user_achievements` = gamification plateforme

---

## Pilier 8 — Reputation Engine

### Comportement cible

Score par rôle, recalculé depuis l'activité réelle :

| Rôle | Poids signaux |
|------|---------------|
| Organisateur | events publiés, taux scan, revenus, rétention invités |
| Partenaire | conversions, commission, taux attribution |
| Staff | attendance, shifts complétés, retards |
| Scanner | scans/jour, denied rate, offline sync |
| Participant | présence, wallet claims, feedback futur |

### Extension technique

- **Table** : `user_reputation_scores` (migration 037)
  - `user_id`, `role_context`, `score`, `components jsonb`, `computed_at`
- **RPC** : `compute_user_reputation(p_user_id)` — batch nightly + on-demand
- **Affichage** : badge score sur profil public (opt-in) — pas de leaderboard public Phase 4.0

---

## Pilier 9 — INVORA ID

### Comportement cible

Identité unique INVORA :

| Élément | Spécification |
|---------|---------------|
| ID affiché | `INV-XXXXXX` (comme `PART-XXXXXX` partenaire) |
| QR personnel | payload signé — pattern `build_universal_qr_payload` (027) |
| Carte numérique | composant réutilisant `DigitalPassCard` |
| Profil public | `/public/profile/{slug}` |

### Extension technique

- **Étendre** `profiles` : `invora_id`, `slug`, `qr_payload`, `qr_signature`, `public_profile_enabled`
- **RPC** : `ensure_invora_id`, `get_public_profile_by_slug`, `verify_invora_qr`
- **UI mobile** : section Compte « Mon INVORA ID »
- **UI public** : `app/public/profile/[slug].tsx` — réutilise `GuestPassExperience` patterns

---

## Pilier 10 — Ecosystem Analytics

### Comportement cible

Mesurer la croissance réseau :

| Métrique | Calcul |
|----------|--------|
| Croissance réseau | `user_contact_edges` count / user / mois |
| Engagement | `wallet_activity_logs` + `auth_sessions` |
| Rétention | cohortes `auth_sessions` D7/D30 |
| Activité | events/user, scans/user |
| Effet viral | `partner_attributions` + invitations → signups (`link_guest_accesses_to_user`) |

### Extension technique

- **Centraliser** dans `analytics_events` (server-side) — remplacer `public-analytics.service.ts` local pour prod
- **RPC admin** : `get_ecosystem_dashboard` — agrégats plateforme (admin only)
- **RPC user** : `get_user_engagement_summary` — pour compte personnel
- **Ne pas** dupliquer `event_metrics` (reste per-event)

---

## Plan d'exécution — sous-phases

```
Phase 4A — Identity Layer        (9 INVORA ID + 1 Universal Profile)
Phase 4B — Passport              (2 Event Passport + wallet timeline unifié)
Phase 4C — Graph & Reputation    (3 Contact Graph + 8 Reputation)
Phase 4D — Discovery             (4 Event Discovery + 5 Partner Marketplace)
Phase 4E — Marketplaces & Gamif  (6 Team Marketplace + 7 Achievements)
Phase 4F — Analytics             (10 Ecosystem Analytics)
```

| Sous-phase | Piliers | Migrations | Écrans touchés |
|------------|---------|------------|----------------|
| **4A** | 1, 9 | 036 | `compte`, `public/profile` |
| **4B** | 2 | 036 | `compte/passeport`, wallet history |
| **4C** | 3, 8 | 036–037 | compte réseau |
| **4D** | 4, 5 | 038 | `accueil`, hub partenaires |
| **4E** | 6, 7 | 037 | hub équipe, notifications |
| **4F** | 10 | 039 | admin (futur), compte stats |

---

## Migrations proposées

| Migration | Contenu |
|-----------|---------|
| **036** | `profiles` extensions (invora_id, slug, qr, public flags) + `user_contact_edges` + RPC passport/profile/invora_id |
| **037** | `achievement_definitions`, `user_achievements`, `user_reputation_scores`, `staff_marketplace_profiles` |
| **038** | `list_discoverable_events`, `score_event_relevance`, partner marketplace columns |
| **039** | `get_ecosystem_dashboard`, `get_user_engagement_summary`, vues analytics |

---

## Surfaces UI (extensions, pas refonte)

| Surface existante | Ajout Phase 4 |
|-------------------|---------------|
| `/(tabs)/compte` | Profil universel, INVORA ID, lien passeport |
| `/(tabs)/accueil` | Découverte « Pour vous », réseau récent |
| `/(tabs)/wallet` | Lien passeport (inchangé fonctionnellement) |
| Hub `[id]/partenaires` | Marketplace partenaires (organisateur) |
| Hub `[id]/equipe` | Marketplace staff (CTA) |
| `app/public/` | `profile/[slug]` profil public |

**Interdit :** nouvel onglet tab bar, refonte Mother Card wizard, refonte Hub index.

---

## Critères de sortie Phase 4

| Critère | Mesure |
|---------|--------|
| Rétention inter-événements | D30 users avec ≥1 action wallet/passport hors event actif |
| Profil universel actif | % users avec `invora_id` + passport ≥1 entrée |
| Graphe | ≥1 edge/user moyen après 3 événements |
| Découverte | CTR section accueil « Pour vous » > baseline landing |
| Marketplace | ≥1 recherche partenaire/staff / orga actif / mois |
| Achievements | ≥30% users actifs avec ≥1 achievement |
| INVORA ID | QR scannable + profil public accessible |
| Analytics | Rétention cohorte visible dans `get_ecosystem_dashboard` |

**Qualitatif :** *« Les utilisateurs ne viennent plus uniquement pour gérer un événement — ils restent dans INVORA entre deux événements. »*

---

## Dépendances

| Prérequis | Statut |
|-----------|--------|
| Phase 0.6 Hub opérationnel | ✅ |
| Phase 1A consolidation | ✅ |
| Phase 1B RPC rationalization | Recommandé avant 4C–4F |
| Cloud `verify:create-experience` | Recommandé avant migrations 036+ |
| `CANONICAL_SOURCES.md` à jour | Ajouter ECOSYSTEM après 4A |

---

## Canon à ajouter (post-4A)

| Domaine | Source unique proposée |
|---------|------------------------|
| **ECOSYSTEM PROFILE** | `apps/mobile/services/ecosystem-profile.service.ts` → RPC `get_universal_profile` |
| **PASSPORT** | `apps/mobile/services/event-passport.service.ts` → RPC `get_user_event_passport` |
| **INVORA ID** | `apps/mobile/services/invora-id.service.ts` → RPC `ensure_invora_id` |
| **DISCOVERY** | `apps/mobile/services/event-discovery.service.ts` → RPC `list_discoverable_events` |
| **REPUTATION** | RPC `compute_user_reputation` — pas de calcul client |

---

## Suite automatique

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 4A — IDENTITY LAYER                                   ║
║  STATUT : ⏳ PRÊT À LANCER                                    ║
║                                                              ║
║  Migration 036 · INVORA ID · Universal Profile · Profil public║
╚══════════════════════════════════════════════════════════════╝
```

**Phase 4A livrables :**
1. Migration `036` — colonnes `profiles` + RPC `ensure_invora_id`, `get_universal_profile`, `get_public_profile_by_slug`
2. Services mobile canon + extension écran `compte`
3. Route `public/profile/[slug]`
4. Tests : typecheck + verify RPC cloud
5. `docs/PHASE4A_REPORT.md`

---

## Références

- `docs/CANONICAL_SOURCES.md`
- `docs/PHASE23_ROLES_PERMISSIONS_ENGINE.md`
- `docs/PHASE29_SMART_WALLET_PREMIUM.md`
- `docs/PHASE31_EVENT_TEAM_MANAGEMENT.md`
- `docs/PHASE27_GUEST_MODE_DIGITAL_PASSES.md`
- `supabase/migrations/20250601000021_roles_permissions_engine.sql`
- `supabase/migrations/20250601000028_event_team_management.sql`
