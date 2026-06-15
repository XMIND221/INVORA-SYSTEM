# RPC REGISTRY — Phase 0.5

Légende : **U** = utilisée · **—** = non utilisée client · **L** = legacy · **D** = dépréciée · **S** = supprimable Phase 1

---

## Events & Mother Card

| RPC | Migration | Cloud | Mobile | Web | U | L | D | S |
|-----|-----------|:-----:|:------:|:---:|:---:|:---:|:---:|:---:|
| `create_experience` | 034 | ✅ | ✅ | ✅ | U | — | — | — |
| `update_experience` | 011 | ✅ | ✅ | ✅ | U | — | — | — |
| `publish_experience` | 034 | ✅ | ✅ | ✅ | U | — | — | — |
| `archive_experience` | 011 | ✅ | — | ✅ | U | — | — | — |
| `reactivate_experience` | 011 | ✅ | — | ✅ | U | — | — | — |
| `delete_draft_experience` | 011 | ✅ | — | ✅ | U | — | — | — |
| `duplicate_experience` | 011 | ✅ | — | ✅ | U | — | — | — |
| `get_event_by_slug_or_id` | 011 | ✅ | ✅ | ✅ | U | — | — | — |
| `seed_event_access_types` | 034 | ✅ | — | — | — | — | — | — (interne SQL) |

---

## Wallet

| RPC | Migration | Cloud | Mobile | Web | U | S |
|-----|-----------|:-----:|:------:|:---:|:---:|:---:|
| `list_user_wallet_accesses` | 006/022 | ✅ | ✅ | ✅ | U | — |
| `search_user_wallet_accesses` | 006 | ✅ | ✅ | ✅ | U | — |
| `get_wallet_access_analytics` | 006 | ✅ | ✅ | ✅ | U | — |
| `claim_access` | 006 | ✅ | ✅ | ✅ | U | — |
| `reconcile_user_wallet` | 006 | ✅ | ✅ | ✅ | U | — |
| `log_wallet_activity` | 026 | ✅ | ✅ | — | U | — |
| `get_wallet_smart_summary` | 026 | ✅ | ✅ | — | U | — |
| `get_digital_pass_by_reference` | 024 | ✅ | ✅ | — | U | — |

---

## Scanner

| RPC | Migration | Cloud | Mobile | Web | U | S |
|-----|-----------|:-----:|:------:|:---:|:---:|:---:|
| `validate_access_scan` | 027 | ✅ | ✅ | ✅ | U | — |
| `validate_access_scan_anon` | 023 | ✅ | ✅ | — | U | — |
| `validate_pass` | 027 | ✅ | ✅ | — | U | — |
| `get_scanner_session_context` | 031 | ✅ | ✅ | ✅ | U | — |
| `get_scanner_live_stats` | 019 | ✅ | ✅ | ✅ | U | — |
| `get_scanner_history` | 005 | ✅ | ✅ | ✅ | U | — |
| `get_scanner_field_analytics` | 014 | ✅ | ✅ | ✅ | U | — |
| `enqueue_scanner_offline_scan` | 014 | ✅ | ✅ | ✅ | U | — |
| `sync_scanner_offline_batch` | 014 | ✅ | ✅ | ✅ | U | — |
| `search_access_for_scan` | 005 | ✅ | ✅ | ✅ | U | — |
| `activate_scanner_temp_session` | 023 | ✅ | ✅ | — | U | — |
| `create_event_scanner_share` | 025 | ✅ | ✅ | — | U | — |
| `get_event_scanner_staff_dashboard` | 025 | ✅ | ✅ | — | U | — |
| `validate_access_scan_temp` | 023 | ✅ | — | — | — | **S** (morte) |

---

## Finance

| RPC | Migration | Cloud | Mobile | Web | U |
|-----|-----------|:-----:|:------:|:---:|:---:|
| `calculate_inviter_pricing_quote` | 009 | ✅ | ✅ | ✅ | U |
| `calculate_vendre_pricing_quote` | 009 | ✅ | ✅ | ✅ | U |
| `calculate_invora_commission` | 003 | ✅ | — | ✅ | U |
| `calculate_partner_commission` | 004 | ✅ | ✅ | ✅ | U |
| `get_organizer_balance_summary` | 030 | ✅ | ✅ | ✅ | U |
| `get_organizer_finance_dashboard` | 030 | ✅ | ✅ | — | U |
| `get_finance_report` | 009 | ✅ | ✅ | ✅ | U |
| `get_financial_ledger` | 020 | ✅ | ✅ | ✅ | U |
| `create_organizer_payout_request` | 009 | ✅ | ✅ | ✅ | U |
| `list_organizer_payout_requests` | 020 | ✅ | ✅ | ✅ | U |

---

## Partner

| RPC | Migration | Cloud | Mobile | Web | U |
|-----|-----------|:-----:|:------:|:---:|:---:|
| `get_partner_dashboard` | 022 | ✅ | ✅ | ✅ | U |
| `get_or_create_partner_for_user` | 013 | ✅ | — | ✅ | U |
| `record_partner_click` | 013 | ✅ | — | ✅ | U |
| `record_partner_conversion` | 015 | ✅ | — | ✅ | U |
| `list_partner_withdrawals` | 022 | ✅ | ✅ | ✅ | U |
| `create_partner_withdrawal_request` | 022 | ✅ | ✅ | ✅ | U |
| `list_partner_media_kit` | 013 | ✅ | ✅ | ✅ | U |

---

## Creative & Team (mobile-first)

| RPC | Migration | Mobile | Web |
|-----|-----------|:------:|:---:|
| `get_creative_studio` | 033 | ✅ | — |
| `select_creative_variant` | 033 | ✅ | — |
| `invite_team_member` | 028 | ✅ | — |
| `get_event_team_dashboard` | 028 | ✅ | — |

---

## RPC mortes / dupliquées / supprimables Phase 1

| RPC / Symbole | Type | Action Phase 1 |
|---------------|------|----------------|
| `validate_access_scan_temp` | Morte (client) | Vérifier cloud puis DROP si inutile |
| `usePublishExperience` | Hook mort | Supprimer fichier |
| `public-access.service` `mark_invitation_opened` fire-and-forget | D | Migrer vers inviter.service pattern |
| `upsert_event_design_identity` (web) | Legacy design | Remplacer par creative engine 033 |
| Double entrée `publish_experience` (hub, supprimée 0.5) | Dupliquée | ✅ Résolu |

---

## Edge Functions (complément)

| Function | RPC interne |
|----------|-------------|
| `scanner-validate-access` | `validate_access_scan` |
| `calculate-finance-quote` | `calculate_*_pricing_quote` |
| `calculate-partner-commission` | `calculate_partner_commission` |
| `payment-initiate` | `initiate_vendre_checkout` |
| `payment-webhook-processor` | `process_payment_webhook` |
