# PHASE 31 — Event Team Management

## Objectif

Centraliser la gestion des équipes événementielles dans INVORA : organigramme, invitations, missions, permissions, planning, pointage, annonces et badges staff.

---

## Migration

`supabase/migrations/20250601000028_event_team_management.sql`

```bash
npx supabase db push
```

### Tables

| Table | Rôle |
|-------|------|
| `event_teams` | Organigramme (Direction, Accueil, Scanner, VIP…) |
| `team_roles` | Catalogue missions + permissions/zones par défaut |
| `team_members` | Extension 1:1 de `event_staff` (Phase 28) |
| `team_permissions` | Catalogue permissions (`scanner.use`, `zone.vip`…) |
| `staff_permissions` | Permissions effectives par membre (existant Phase 28) |
| `team_shifts` | Planning (poste, zone, horaires) |
| `team_attendance` | Pointage (arrivée, pause, retour, fin) |
| `team_announcements` | Communication équipe |
| `staff_invitations` | Invitations (code, lien, QR) |
| `team_badges` | Badge numérique staff |
| `team_audit_logs` | Audit immuable |

### Missions

`accueil`, `scanner`, `securite`, `vip`, `backstage`, `media`, `partenaire`, `logistique`, `coordination`, `custom`

### RPC principales

| RPC | Description |
|-----|-------------|
| `invite_team_member` | Ajouter membre (tél, email) → code `TEAM-XXXXXX`, lien `invora://team/{token}`, badge |
| `activate_team_invite` | Parcours staff : activation accès équipe |
| `list_team_members` | Liste enrichie (mission, zones, badge, prochain shift) |
| `get_event_team_dashboard` | Vue commandement organisateur |
| `get_event_team_org_chart` | Organigramme temps réel |
| `reassign_team_member` | Réassignation mission/zone en secondes |
| `deactivate_team_member` | Retrait staff |
| `upsert_team_shift` / `list_team_shifts` | Planning |
| `record_team_attendance` | Pointage |
| `create_team_announcement` | Annonces ciblées |
| `get_team_badge` / `verify_team_badge` | Badge présentable / vérifiable |
| `get_my_team_dashboard` | Dashboard membre (ma mission, planning, badge) |

### Compatibilité Phase 28

- S'appuie sur `event_staff` + `staff_permissions`
- `assert_event_team_manage` délègue à `assert_event_scanner_manage`
- Scanner sharing (`scanner-share`) reste le canal terrain pour missions scanner

---

## Mobile

| Fichier | Rôle |
|---------|------|
| `types/event-team.ts` | Types missions, statuts, dashboard |
| `services/event-team.service.ts` | Client RPC équipe |
| `app/(tabs)/evenements/[id]/equipe.tsx` | **Onglet Équipe** organisateur |
| `app/public/team.tsx` | Parcours invitation staff |
| `components/team/*` | Dashboard, organigramme, invite, liste, annonces, mission staff |
| Experience Hub `index.tsx` | Module **Équipe** avec KPIs |

### Parcours staff

```
Invitation reçue (code / lien / QR)
        ↓
/public/team → activate_team_invite
        ↓
Ma mission · planning · badge · pointage
```

### Parcours organisateur

```
Experience Hub → Équipe → equipe.tsx
        ↓
Inviter · organigramme · réassigner · annonces · scanner
```

---

## UX

- Langage simple : *Présent*, *Ma mission*, *Où je travaille*
- Vue commandement : effectif, présents, absents, scanners actifs
- Réassignation en un tap depuis la liste membres

---

## Résultat

INVORA devient le centre de gestion des équipes — 10 à 500 personnes — sans WhatsApp, Excel ou listes papier.
