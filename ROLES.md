# INVORA — Rôles & permissions (3 niveaux)

## Architecture

```
Niveau 1 — Gouvernance (back-office INVORA)
  └─ Administrateur (1/event = events.organizer_id)
  └─ Collaborateurs (0–n, missions scopées)

Niveau 2 — Opérations terrain (Jour J)
  └─ Membres équipe (event_staff / team_members)
  └─ Postes scanner (devices, rôles terrain)

Niveau 3 — Bénéficiaires
  └─ Participants INVITER ou VENDRE (accès / billets)
```

**Règle absolue :** 1 événement = 1 administrateur unique (créateur). Les collaborateurs ne deviennent jamais administrateurs.

## Les 4 profils applicatifs

| Profil | Modèle | Parcours |
|--------|--------|----------|
| **Administrateur** | `events.organizer_id` | Création → hub complet |
| **Collaborateur** | `event_collaborators` | Invitation → accept → hub scopé |
| **Équipe** | `team_members` / `event_staff` | Invitation → badge → mission terrain |
| **Participant** | `wallet_passes` / billets | Mother Card → claim / achat |

## Rôles collaborateurs (Niveau 1)

| Rôle | Modules hub |
|------|-------------|
| Invitations | mes-acces, invitations, invites, pass-digitaux |
| Billetterie | billets, wallet, statistiques |
| Communication | studio, supports |
| Jour J | scanner-share, statistiques (lecture live) |
| Équipe | equipe (membres, badges) |

Source : `apps/mobile/lib/invora-role-taxonomy.ts`

## Rôles terrain (Niveau 2)

Organisation · Scanner · Sécurité · Presse · Photographe · Vidéaste · Technique · Partenaire · Sponsor · Bénévole

Mappings : `teamCode` (création) ↔ `TeamMission` (backend) ↔ `TerrainScannerRole` (postes scanner)

## AppRole global (navigation)

| Rôle | Usage |
|------|-------|
| `organisateur` | Créateur / administrateur app |
| `participant` | Invité / acheteur |
| `scanner` | Profil scan global |
| `partenaire` | Partenaire commercial |
| `admin` | Plateforme |

`get_user_permissions` retourne aussi `eventCollaborators` (missions acceptées par événement).

## Backend

- Tables : `event_collaborators`, `event_activity_log`, `events.management_mode`
- RPCs : `invite_event_collaborator`, `activate_collaborator_invite`, `append_event_activity`, …
- Migration : `supabase/migrations/20250601000038_event_collaborators_governance.sql`

## Sécurité

### Politique d'accès événement

| Action | Vérification |
|--------|--------------|
| Publish, archive, mode collaboratif, inviter collaborateurs | `is_event_administrator` (= `events.organizer_id`) |
| Modules hub collaborates (invités, billets, studio, …) | `assert_event_collaborator_module(event_id, module)` |
| Journal d'activité (lecture/écriture) | `assert_event_governance_access` |
| Gestion équipe terrain | `assert_event_team_manage` / `activate_team_invite` |

### Règles

- **`is_event_organizer`** et **`is_event_administrator`** sont équivalents (organizer_id).
- Les collaborateurs **ne passent jamais** `is_event_organizer` ; leur accès est scopé par mission.
- Aucune RPC ne crée `event_roles.organizer` pour un collaborateur.
- RPCs sensibles (creative engine, publish, governance) restent **admin-only** ; les collaborateurs n'y accèdent pas via le hub mobile guardé par `useEventHubAccess`.
- Scanner terrain et staff utilisent `has_event_role` / tokens d'invitation — parcours distinct du back-office collaborateurs.
