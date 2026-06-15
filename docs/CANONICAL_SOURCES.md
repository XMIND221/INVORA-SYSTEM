# CANONICAL SOURCES — Phase 0.5

Une seule source de vérité par domaine. Toute divergence = dette à résoudre en Phase 1.

| DOMAINE | SOURCE UNIQUE | Fichier(s) | Backend |
|---------|---------------|------------|---------|
| **EVENTS** | `apps/mobile/services/experience.service.ts` (mobile) · `src/services/events.service.ts` (web) | RPC `create_experience`, `update_experience`, `publish_experience` | migration 011 + 034 |
| **MOTHER CARD** | `apps/mobile/services/mother-card.service.ts` | `hooks/useCreateMotherCard.ts` → `experience-publish.service.ts` | RPC create + publish |
| **WALLET** | `apps/mobile/services/wallet.service.ts` · `src/services/wallet.service.ts` | RPC `list_user_wallet_accesses`, `claim_access`, `reconcile_user_wallet` | migration 006 + 022 |
| **SCANNER** | `apps/mobile/services/scanner.service.ts` · `src/services/scanner.service.ts` | RPC `validate_access_scan`, `get_scanner_session_context` | migration 005 + 027 |
| **PARTNER** | `src/services/partner.service.ts` (complet) · `apps/mobile/services/partner.service.ts` (dashboard) | RPC `get_partner_dashboard`, `calculate_partner_commission` | migration 004 + 013 |
| **FINANCE** | `apps/mobile/services/finance.service.ts` · `src/services/finance.service.ts` | RPC `calculate_*_pricing_quote`, `get_organizer_*` | migration 009 + 020 |
| **PERMISSIONS** | `apps/mobile/services/permissions.service.ts` | RPC `get_user_permissions`, `get_navigation_for_role` | migration 021 |
| **SUPPORTS** | `apps/mobile/lib/design-identity-engine.ts` + `services/creative.service.ts` | RPC `get_creative_studio`, `select_creative_variant` | migration 033 |
| **PARTICIPANTS** | `apps/mobile/lib/access-types.ts` + draft `participantRoles` | Sérialisé dans `p_access_types` via `create_experience` | migration 034 `seed_event_access_types` |
| **ECOSYSTEM IDENTITY** | `apps/mobile/services/ecosystem-identity.service.ts` | RPC `ensure_invora_id`, `get_universal_profile`, `get_public_profile_by_slug`, `update_public_profile` | migration 036 |

---

## Règles

1. **Calculs métier** → RPC ou Edge Functions uniquement (jamais React).
2. **Affichage** → `formatFcfa`, labels, navigation — autorisé côté client.
3. **Mobile** = plateforme primaire Mother Card + Hub.
4. **Web** = studio Lovable + pages publiques ; aligné sur mêmes RPC.
5. **Mocks** → interdits en production (supprimés de `finance.service.ts` Web Phase 0.5).

---

## Services délégués (non sources de vérité)

| Service | Rôle | Ne pas utiliser pour |
|---------|------|----------------------|
| `experience-hub.service.ts` | Agrégation KPI hub | Création événement |
| `experience-finance.service.ts` | Résumé finance par event | Calcul commissions |
| `event-engine/index.ts` (web) | Orchestration studio | Logique financière |
| `useExperienceHub` | Lecture hub | Publication Mother Card |
