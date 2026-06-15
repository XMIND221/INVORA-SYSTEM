# WEB / MOBILE ALIGNMENT — Phase PRE-1

**Date :** 2025-06-01  
**Méthode :** Analyse statique des services (`apps/mobile/services/*`, `src/services/*`) — aucune modification de code.

---

## 1. Synthèse par module

| Module | Source de vérité | Service Mobile | Service Web | RPC principale | Divergence |
|--------|------------------|----------------|-------------|----------------|------------|
| **Mother Card** | Mobile wizard | `mother-card.service` → `experience-publish.service` | `event-engine` → `events.service` | `create_experience`, `publish_experience` | Web : 9 params vs Mobile : 16 |
| **Hub** | Mobile uniquement | `experience-hub.service`, `useExperienceHub` | — (pas d'équivalent) | `get_vendre_ticketing_analytics`, dashboards | Web sans hub Mother Card |
| **Wallet** | RPC backend | `wallet.service` | `wallet.service` | `list_user_wallet_accesses`, `claim_access` | Aligné |
| **Scanner** | RPC backend | `scanner.service` | `scanner.service` | `validate_access_scan`, `get_scanner_session_context` | Mobile + temp session / sharing |
| **Partenaires** | RPC backend | `partner.service` (lecture) | `partner.service` (complet) | `get_partner_dashboard` | Web plus complet (conversions, campagnes) |
| **Finance** | RPC backend | `finance.service` | `finance.service` | `calculate_*_pricing_quote`, `get_organizer_*` | Web : fallbacks mock |
| **Creative** | RPC backend | `creative.service` | — | `get_creative_studio`, `select_creative_variant` | Mobile only (Phase 33) |
| **Équipe** | RPC backend | `event-team.service` | — | `invite_team_member`, `get_event_team_dashboard` | Mobile only |
| **Auth** | RPC backend | `passwordless-auth.service` | Supabase Auth direct | `check_otp_rate_limit`, etc. | Mobile passwordless |
| **Paiements** | RPC + Edge | — (mobile) | `payment.service` | `initiate_vendre_checkout`, `create_inviter_checkout` | Web only checkout |

---

## 2. Mother Card & Hub

### Mobile

- **Create :** `useCreateMotherCard` → 16 params Phase 34
- **Hub publish draft :** `useExperienceHub.publish` → `publish_experience` seul
- **Navigation :** 4 onglets + `MotherCardHubNav`

### Web

- **Create :** `createExperienceFromDraft` → **9 params** (sans creative/GPS/access_types)
- **Publish :** `publishExperienceFromDraft` → `update_experience` + `publish_experience`
- **Studio :** `publish-studio-experience.ts`

**Verdict :** ❌ NON ALIGNÉ sur `create_experience`.

---

## 3. Wallet

| RPC | Mobile | Web | Cloud |
|-----|--------|-----|-------|
| `list_user_wallet_accesses` | ✅ | ✅ | ✅ |
| `search_user_wallet_accesses` | ✅ | ✅ | ✅ |
| `get_wallet_access_analytics` | ✅ | ✅ | ✅ |
| `claim_access` | ✅ | ✅ | ✅ |
| `reconcile_user_wallet` | ✅ | ✅ | ✅ |
| `log_wallet_activity` | ✅ | — | ✅ |
| `get_wallet_smart_summary` | ✅ (activity) | — | ✅ |
| `get_digital_pass_by_reference` | ✅ | — | ✅ |

**Calculs financiers côté React :** aucun — affichage `formatFcfa` uniquement.  
**Verdict Wallet :** ✅ ALIGNÉ (mobile lead, web subset).

---

## 4. Scanner

| RPC / Flux | Mobile | Web | Cloud |
|------------|--------|-----|-------|
| `get_scanner_session_context` | ✅ | ✅ | ✅ |
| `validate_access_scan` | ✅ | ✅ | ✅ |
| `validate_access_scan_anon` | ✅ (temp session) | — | ✅ |
| `activate_scanner_temp_session` | ✅ | — | ✅ |
| `get_scanner_temp_session_context` | ✅ | — | ✅ |
| `get_scanner_live_stats` | ✅ | ✅ | ✅ |
| `get_scanner_history` | ✅ | ✅ | ✅ |
| `get_scanner_field_analytics` | ✅ | ✅ | ✅ |
| `enqueue_scanner_offline_scan` | ✅ | ✅ | ✅ |
| `sync_scanner_offline_batch` | ✅ | ✅ | ✅ |
| `search_access_for_scan` | ✅ | ✅ | ✅ |
| `create_event_scanner_share` | ✅ | — | ✅ |
| `list_event_scanner_shares` | ✅ | — | ✅ |
| `get_event_scanner_staff_dashboard` | ✅ | — | ✅ |
| Edge `scanner-validate-access` | — | — | ✅ (backend) |

**Mapping validation :** Mobile `mapUniversalPassValidation` vs Web `mapRpc` local — même RPC, mappers différents mais champs identiques.

**Verdict Scanner :** ✅ ALIGNÉ (flux core identique ; mobile étendu staff/temp).

---

## 5. Finance

| RPC | Mobile | Web | Cloud |
|-----|--------|-----|-------|
| `calculate_inviter_pricing_quote` | ✅ throw | ✅ + **mock fallback** | ✅ |
| `calculate_vendre_pricing_quote` | ✅ throw | ✅ + mock + edge fallback | ✅ |
| `calculate_invora_commission` | via finance | ✅ vendre.service | ✅ |
| `get_organizer_balance_summary` | ✅ | ✅ + mock | ✅ |
| `get_organizer_finance_dashboard` | ✅ | — | ✅ |
| `get_finance_report` | ✅ | ✅ | ✅ |
| `get_financial_ledger` | ✅ | — | ✅ |
| `create_organizer_payout_request` | ✅ | ✅ | ✅ |
| `list_organizer_payout_requests` | ✅ | — | ✅ |
| `calculate_partner_commission` | ✅ | ✅ | ✅ |

**Divergence critique Web :** `src/services/finance.service.ts` utilise `fixtureInviterQuote`, `fixtureVendreQuote`, `MOCK_ORGANIZER_BALANCE` si RPC échoue.

**Verdict Finance :** ⚠️ PARTIEL — mobile strict backend ; web tolérant offline/mock.

---

## 6. Partenaires

| RPC | Mobile | Web | Cloud |
|-----|--------|-----|-------|
| `get_partner_dashboard` | ✅ | ✅ | ✅ |
| `calculate_partner_commission` | ✅ finance | ✅ | ✅ |
| `get_or_create_partner_for_user` | — | ✅ | ✅ |
| `record_partner_click` | — | ✅ | ✅ |
| `record_partner_open` | — | ✅ | ✅ |
| `record_partner_conversion` | — | ✅ | ✅ |
| `attribute_partner_vendre_sale` | — | ✅ | ✅ |
| `list_partner_withdrawals` | ✅ withdrawal svc | ✅ | ✅ |
| `create_partner_withdrawal_request` | ✅ | ✅ | ✅ |
| `list_partner_media_kit` | ✅ | ✅ | ✅ |
| `ensure_partner_campaign` | — | ✅ | ✅ |

**Un seul moteur partenaire backend** (`partner_engine` migrations 004, 013).  
Mobile = dashboard + retraits ; Web = tracking conversions complet.

**Verdict Partenaires :** ⚠️ PARTIEL — même backend, couverture client asymétrique.

---

## 7. Tableau RPC complet (modules critiques)

| RPC | Mobile | Web | Cloud | Version | Statut |
|-----|:------:|:---:|:-----:|---------|--------|
| `create_experience` | ✅ 16p | ✅ 9p | ✅ 16p | 034 | ❌ Web legacy |
| `update_experience` | ✅ | ✅ | ✅ | 011 | ✅ |
| `publish_experience` | ✅ | ✅ | ✅ | 034 | ✅ |
| `archive_experience` | — | ✅ | ✅ | 011 | Web only |
| `duplicate_experience` | — | ✅ | ✅ | 011 | Web only |
| `get_event_by_slug_or_id` | ✅ | ✅ | ✅ | 011 | ✅ |
| `validate_access_scan` | ✅ | ✅ | ✅ | 027 | ✅ |
| `validate_pass` | ✅ | — | ✅ | 027 | Mobile only |
| `get_scanner_session_context` | ✅ | ✅ | ✅ | 031 | ✅ |
| `list_user_wallet_accesses` | ✅ | ✅ | ✅ | 022 | ✅ |
| `claim_access` | ✅ | ✅ | ✅ | 006 | ✅ |
| `calculate_inviter_pricing_quote` | ✅ | ✅* | ✅ | 009 | ⚠️ Web mock |
| `calculate_vendre_pricing_quote` | ✅ | ✅* | ✅ | 009 | ⚠️ Web mock |
| `get_organizer_finance_dashboard` | ✅ | — | ✅ | 030 | Mobile lead |
| `get_partner_dashboard` | ✅ | ✅ | ✅ | 022 | ✅ |
| `get_creative_studio` | ✅ | — | ✅ | 033 | Mobile only |
| `invite_team_member` | ✅ | — | ✅ | 028 | Mobile only |
| `initiate_vendre_checkout` | — | ✅ | ✅ | 010 | Web only |
| `mark_invitation_opened` | ✅ | ✅ | ✅ | 015 | ✅ |
| `claim_invitation` | — | ✅ | ✅ | 015 | Web lead |
| `get_vendre_ticketing_analytics` | ✅ | ✅ | ✅ | 003 | ✅ |

\* Web avec fallback fixture si RPC indisponible.

### RPC legacy / mortes / dupliquées

| Catégorie | RPC / Symbole | Détail |
|-----------|---------------|--------|
| **Legacy signature** | `create_experience` (9 params) | Web `events.service.ts` — incompatible Phase 34 |
| **Dupliquée (client)** | `publish_experience` | Wizard + Hub + Web studio — même RPC, 3 entrées UI |
| **Mort (hook)** | `usePublishExperience` | 0 imports, `@deprecated` |
| **Mort (service)** | `public-access.service` mark via rpc fire-and-forget | `@deprecated`, usage minimal |
| **Cloud only** | `seed_event_access_types` | Interne SQL, pas d'appel client direct |
| **Non utilisée client** | `validate_access_scan_temp` | Définie migration 023, mobile utilise `validate_access_scan_anon` |

---

## 8. create_experience — audit signatures

| Emplacement | Params envoyés | Aligné 034 ? |
|-------------|----------------|--------------|
| `apps/mobile/services/experience.service.ts` | 16 | ✅ |
| `scripts/verify-create-experience-rpc.mjs` | 16 | ✅ |
| `supabase/migrations/20250601000034_*.sql` | 16 | ✅ |
| `src/services/events.service.ts` | **9** | ❌ |
| `src/features/event-engine/index.ts` | via events.service | ❌ |

**Aucun fallback mobile** sur ancienne signature. Message PGRST202 explicite dans `experience-publish.service.ts`.

---

## 9. Verdicts par module

| Module | Verdict |
|--------|---------|
| Mother Card | ⚠️ PARTIEL |
| Hub | ✅ ALIGNÉ (mobile seul — intentionnel) |
| Wallet | ✅ ALIGNÉ |
| Scanner | ✅ ALIGNÉ |
| Finance | ⚠️ PARTIEL |
| Partenaires | ⚠️ PARTIEL |
| Web global | ❌ NON ALIGNÉ (`create_experience`) |
| Mobile global | ✅ ALIGNÉ (hors chemins hub draft) |
