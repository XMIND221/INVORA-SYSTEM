# PHASE 23 — Roles & Permissions Engine

**Date :** 1 juin 2026  
**Périmètre :** Supabase RBAC + navigation dynamique mobile

---

## Objectif

Chaque utilisateur ne voit que les outils utiles à son rôle. Permissions centralisées Supabase, navigation et routes adaptées automatiquement, changement de rôle instantané.

---

## Rôles officiels

| Rôle | Navigation principale |
|------|----------------------|
| **Participant** | Accueil · Wallet · Compte |
| **Organisateur** | Accueil · Expériences · Scanner · Compte |
| **Partenaire** | Accueil · Commissions · Wallet · Compte |
| **Scanner** | Scanner · Compte |
| **Admin** | Dashboard · Organisation · Finance · Compte |

---

## Backend — migration 021

`supabase/migrations/20250601000021_roles_permissions_engine.sql`

### Tables

- `user_roles` — rôles additionnels par utilisateur
- `role_permissions` — matrice rôle → permission
- `organizations` / `organization_members`
- `profiles.active_role` — rôle actif (switch)

### RPC

| RPC | Rôle |
|-----|------|
| `get_user_permissions` | Permissions + rôles disponibles + rôles événement |
| `get_navigation_for_role` | Onglets dynamiques |
| `switch_active_role` | Changement instantané + audit |
| `user_has_permission` / `assert_permission` | Garde RPC |
| `log_security_event` | Audit connexion / refus / switch |

### Permissions seed

`wallet.view`, `events.create`, `events.manage`, `scanner.use`, `finance.view`, `finance.partner`, `partners.manage`, `analytics.view`, `admin.global`, etc.

```bash
npx supabase db push
```

---

## Mobile

### Architecture

```
AuthProvider → AuthGate → RoleProvider → Tabs
                              ↓
                    get_user_permissions (cache 10 min)
                    get_navigation_for_role
```

### Fichiers clés

| Fichier | Rôle |
|---------|------|
| `contexts/RoleContext.tsx` | État permissions + switch |
| `services/permissions.service.ts` | RPC Supabase |
| `lib/navigation-engine.ts` | Fallback nav + garde routes |
| `hooks/useUserCapabilities.ts` | Capacités dérivées |
| `hooks/useTabRouteProtection.ts` | Redirection auto |
| `components/BottomNav.tsx` | Onglets filtrés par rôle |
| `components/RouteGuard.tsx` | Protection layouts |

### Protection routes

- `useTabRouteProtection` — redirection si route interdite
- `RouteGuard` — finance, evenements/create
- Message utilisateur : *« Vous n'avez pas accès à cette fonctionnalité. »*

### Accueil par rôle

- **Participant** — hero Wallet, pas de création
- **Scanner** — CTA scanner direct
- **Partenaire** — KPI commissions
- **Organisateur / Admin** — dashboard complet

### Changement de rôle

Compte → **Changer de rôle** (si multi-rôles) → `switch_active_role` → navigation mise à jour.

---

## Sécurité

- Aucune confiance client : permissions chargées via RPC
- `assert_permission` sur RPC finance sensibles
- Audit `audit_logs` : `role_switched`, `access_denied`, `route_denied`
- RLS sur `user_roles`, `organizations`, `organization_members`

---

## Non modifié

- Design system
- Moteur finance Phase 22
- Wallet / Scanner logique métier
