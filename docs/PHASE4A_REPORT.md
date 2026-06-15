# PHASE 4A REPORT — Identity Layer

**Date :** 2025-06-01  
**Mission :** Identité universelle INVORA — sans réseau social, marketplace, découverte avancée ni réputation publique.

---

## Verdict

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 4A — IDENTITY LAYER                                 ║
║  STATUT : ✅ LIVRÉ (code + migration 036)                     ║
║                                                              ║
║  INVORA ID · Profil universel · Profil public · QR · Passport║
╚══════════════════════════════════════════════════════════════╝
```

| Critère de sortie | État |
|-------------------|------|
| Identité unique `INV-XXXXXXXX` | ✅ |
| Profil public `/public/profile/[slug]` | ✅ |
| QR personnel | ✅ `invora://profile/{slug}` |
| Base passeport (totaux) | ✅ |
| 0 réputation / 0 marketplace / 0 social | ✅ |
| Typecheck mobile | ✅ PASS |

---

## Migration 036

**Fichier :** `supabase/migrations/20250601000036_invora_identity_layer.sql`

### Colonnes `profiles`

| Colonne | Type | Notes |
|---------|------|-------|
| `invora_id` | TEXT UNIQUE | `INV-` + 8 caractères alphanumériques |
| `slug` | TEXT UNIQUE | URL profil public |
| `public_name` | TEXT | Nom affiché |
| `public_bio` | TEXT | Bio courte |
| `public_avatar` | TEXT | URL avatar public |
| `public_city` | TEXT | Ville (profil public) |
| `is_public` | BOOLEAN | Visibilité profil |

### RPC

| RPC | Rôle |
|-----|------|
| `ensure_invora_id` | Provisionne ID + slug + QR (idempotent) |
| `get_universal_profile` | Profil complet + rôles + passeport |
| `get_public_profile_by_slug` | Profil public (anon + auth) |
| `update_public_profile` | Édition champs publics |

### Passeport (totaux)

| Métrique | Source |
|----------|--------|
| `eventsParticipated` | `wallet_access_unified` distinct events |
| `eventsCreated` | `events.organizer_id` |
| `eventsStaff` | `team_members` + `event_staff.user_id` |
| `eventsPartner` | `partner_campaigns` + `partners.user_id` |

---

## Code mobile

| Fichier | Rôle |
|---------|------|
| `types/ecosystem-identity.ts` | Types UniversalProfile, PublicProfile |
| `services/ecosystem-identity.service.ts` | Client RPC canon |
| `hooks/useUniversalProfile.ts` | Query + mutation profil |
| `components/account/InvoraIdentityCard.tsx` | ID + QR + partage |
| `components/account/PassportStatsGrid.tsx` | Totaux passeport |
| `components/account/PublicProfileEditor.tsx` | Édition profil public |
| `app/(tabs)/compte.tsx` | **Mon identité INVORA** |
| `app/public/profile/[slug].tsx` | Profil public |
| `services/auth-bootstrap.service.ts` | `ensureInvoraId` à la connexion |

---

## Flux utilisateur

```
Connexion
  → ensure_invora_id (bootstrap)
  → Compte « Mon identité INVORA »
      → INVORA ID + QR + partage
      → Passeport (4 totaux)
      → Édition profil public
      → Activation is_public
  → /public/profile/{slug} (visiteurs)
```

---

## Déploiement requis

```bash
npm run supabase:db:push
npm run supabase:types:remote
```

---

## Hors scope (confirmé)

- Réseau social / contact graph
- Marketplace partenaire / staff
- Découverte événements
- Réputation / achievements
- RPC réputation ou marketplace

---

## Suite — Phase 4B

**Event Passport** — timeline détaillée, historique badges/pass/wallet, sans réputation.
