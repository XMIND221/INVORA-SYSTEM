# RPC CATALOG — Phase 1B

> Généré automatiquement par `scripts/audit-rpc-phase1b.mjs` + `scripts/generate-rpc-docs.mjs`  
> **197 RPC** inventoriées · audit multi-couche (TS · SQL · Edge · triggers)

## Légende

| Colonne | Signification |
|---------|---------------|
| Migration | Numéro court migration source (dernière version) |
| Cloud | Déployée Supabase (toutes les RPC migrations) |
| Mobile / Web / Edge | Appel client confirmé par grep |
| SQL | Appelée par autre fonction SQL ou trigger |
| Trigger | Référencée dans un `EXECUTE FUNCTION` trigger |
| Utilisée | Au moins une référence client ou SQL |
| Cand. suppr. | Tier D — candidate suppression (preuve totale requise) |
| Tier | A=critique · B=interne · C=legacy · D=morte |

---

## Synthèse par tier

| Tier | Count | Action |
|------|------:|--------|
| A — Critique produit | 108 | Interdiction suppression |
| B — Indirecte (SQL/trigger/ledger) | 78 | Conserver |
| C — Legacy / remplacée | 4 | Déprécier, migrer |
| D — Morte | 7 | Suppression si preuve totale |

---

## Catalogue complet

| RPC | Migration | Date | Cloud | Mobile | Web | Edge | SQL | Trigger | Utilisée | Cand. suppr. | Tier |
|-----|-----------|------|:-----:|:------:|:---:|:----:|:---:|:-------:|:--------:|:------------:|:----:|
| `_complete_ticket_payment_internal` | 10 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `_partner_campaign_code` | 13 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `activate_scanner_temp_session` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `activate_team_invite` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `append_financial_ledger` | 20 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `archive_experience` | 11 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `assert_event_scanner_manage` | 25 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `assert_event_team_manage` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `assert_permission` | 21 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `attribute_partner_vendre_sale` | 13 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `build_universal_qr_payload` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `calculate_inviter_pricing_quote` | 20 | 2025-06-01 | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | — | A |
| `calculate_inviter_unit_price` | 09 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `calculate_invora_commission` | 03 | 2025-06-01 | ✅ | — | ✅ | ✅ | ✅ | — | ✅ | — | C |
| `calculate_partner_commission` | 04 | 2025-06-01 | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | — | A |
| `calculate_partner_commission_inviter` | 04 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `calculate_partner_commission_vendre` | 04 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `calculate_ticket_commission` | 20 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `calculate_vendre_commission_breakdown` | 20 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `calculate_vendre_pricing_quote` | 20 | 2025-06-01 | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | — | A |
| `cancel_pass` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `check_otp_rate_limit` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `claim_access` | 06 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `claim_invitation` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `claim_notification_queue_batch` | 17 | 2025-06-01 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | A |
| `claim_ticket` | 03 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `complete_ticket_payment` | 10 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `compute_digital_pass_signature` | 32 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `compute_scanner_code_signature` | 32 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `compute_universal_pass_signature` | 32 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `confirm_payment_attempt` | 20 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | A |
| `create_event_scanner_share` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `create_experience` | 34 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `create_inviter_checkout` | 10 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `create_organizer_payout_request` | 20 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `create_partner_withdrawal_request` | 22 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `create_payment_refund` | 10 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `create_team_announcement` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `create_ticket_checkout` | 03 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `current_user_role` | 21 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `deactivate_team_member` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `delete_draft_experience` | 11 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `deny_financial_ledger_mutation` | 20 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `duplicate_experience` | 18 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `emit_notification_event` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `enqueue_inviter_distributions` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `enqueue_scanner_offline_scan` | 14 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `enqueue_ticket_distribution` | 16 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `ensure_event_pass_zones` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `ensure_event_scanner_gates` | 14 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `ensure_event_teams` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `ensure_partner_campaign` | 13 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `expire_scanner_temp_sessions` | 23 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `finalize_notification_dispatch` | 17 | 2025-06-01 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | A |
| `freeze_finance_settlement` | 20 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `gate_to_pass_zone` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `gates_for_scan_level` | 25 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `generate_creative_kit` | 33 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `generate_creative_variants` | 33 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_creative_studio` | 33 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_digital_pass_by_reference` | 29 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_event_by_slug_or_id` | 11 | 2025-06-01 | ✅ | ✅ | ✅ | — | — | — | ✅ | — | A |
| `get_event_scanner_staff_dashboard` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_event_team_dashboard` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_event_team_org_chart` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_finance_report` | 22 | 2025-06-01 | ✅ | ✅ | ✅ | — | — | — | ✅ | — | C |
| `get_financial_ledger` | 20 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_guest_access_summary` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_invitation_by_token` | 02 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `get_my_team_dashboard` | 28 | 2025-06-01 | ✅ | ✅ | — | — | — | — | ✅ | — | A |
| `get_navigation_for_role` | 21 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_notification_analytics` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `get_notification_preferences` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `get_or_create_partner_for_user` | 13 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `get_organizer_balance_summary` | 30 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_organizer_finance_dashboard` | 30 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_partner_dashboard` | 22 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_partner_wallet_summary` | 13 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_pass_history` | 27 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_public_ticket_by_token` | 12 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `get_public_ticketing` | 03 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `get_scanner_field_analytics` | 14 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_scanner_history` | 14 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_scanner_live_stats` | 19 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_scanner_session_context` | 31 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_scanner_temp_session_context` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_team_attendance_history` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_team_badge` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_tickets_for_payment_attempt` | 12 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `get_tickets_for_transaction` | 12 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_user_available_roles` | 21 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `get_user_permissions` | 21 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_vendre_ticketing_analytics` | 12 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_wallet_access_analytics` | 06 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `get_wallet_activity_timeline` | 26 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `get_wallet_smart_summary` | 26 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `grant_team_member_permissions` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `handle_new_user` | 01 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `has_event_role` | 01 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `infer_universal_pass_type` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `initiate_vendre_checkout` | 10 | 2025-06-01 | ✅ | — | ✅ | ✅ | ✅ | — | ✅ | — | A |
| `invite_team_member` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `inviter_next_threshold` | 09 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `inviter_next_tier_hint` | 09 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `inviter_tier_label` | 09 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `is_event_organizer` | 01 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `issue_pass` | 27 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `link_guest_accesses_to_user` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `list_event_scanner_devices` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `list_event_scanner_shares` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `list_event_staff` | 25 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `list_organizer_payout_requests` | 20 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `list_partner_media_kit` | 13 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `list_partner_withdrawals` | 13 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `list_payment_providers` | 10 | 2025-06-01 | ✅ | — | ✅ | — | — | — | ✅ | — | A |
| `list_public_ticket_types` | 12 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `list_team_announcements` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `list_team_members` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `list_team_shifts` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `list_user_wallet_accesses` | 22 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `log_auth_session` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_creative_download` | 33 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_event_audit` | 11 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `log_otp_attempt` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_pass_download` | 24 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_pass_view` | 24 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `log_payment_audit` | 10 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `log_scanner_security_event` | 14 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `log_security_event` | 21 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_team_audit` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `log_ticket_distribution` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `log_wallet_activity` | 26 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_wallet_download` | 26 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `log_wallet_share` | 26 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `map_digital_pass_type` | 24 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `mark_invitation_opened` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | C |
| `mission_to_staff_role` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `normalize_pass_reference` | 24 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `notification_channel_allowed` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `pass_zone_to_gate` | 27 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `process_notification_in_app_batch` | 17 | 2025-06-01 | ✅ | — | — | ✅ | — | — | ✅ | — | A |
| `process_notification_queue_batch` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `process_payment_webhook` | 10 | 2025-06-01 | ✅ | — | — | ✅ | ✅ | — | ✅ | — | A |
| `profiles_set_active_role_from_primary` | 29 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `publish_experience` | 34 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `reactivate_experience` | 11 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `reassign_team_member` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `reconcile_payment_attempt` | 12 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `reconcile_user_invitations` | 02 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `reconcile_user_tickets` | 03 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `reconcile_user_wallet` | 06 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `record_guest_access` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `record_notification_delivery_event` | 15 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `record_partner_click` | 13 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `record_partner_conversion` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `record_partner_open` | 13 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `record_team_attendance` | 28 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `record_ticketing_funnel` | 12 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `refresh_partner_campaigns` | 13 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `render_notification_template` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `resolve_creative_category` | 33 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `resolve_scan_pass` | 29 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `resolve_universal_pass` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `revoke_event_scanner_share` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `revoke_pass` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `revoke_scanner_device_session` | 25 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `search_access_for_scan` | 05 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `search_user_wallet_accesses` | 22 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `seed_event_access_types` | 34 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `select_creative_variant` | 33 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `set_updated_at` | 01 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `switch_active_role` | 21 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `sync_partner_media_kit_for_event` | 13 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `sync_scanner_offline_batch` | 14 | 2025-06-01 | ✅ | ✅ | ✅ | — | — | — | ✅ | — | A |
| `sync_scanner_offline_queue` | 05 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `sync_ticket_type_pricing` | 03 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `sync_universal_pass_from_invitation` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `sync_universal_pass_from_ticket` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `sync_user_roles_from_profile` | 29 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `transfer_pass` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `trg_notify_access_used` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `trg_notify_payment_confirmed` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `trg_notify_scanner_security` | 15 | 2025-06-01 | ✅ | — | — | — | ✅ | ✅ | ✅ | — | B |
| `update_experience` | 11 | 2025-06-01 | ✅ | ✅ | ✅ | — | ✅ | — | ✅ | — | A |
| `upgrade_pass` | 27 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `upsert_device_session` | 23 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `upsert_event_design_identity` | 07 | 2025-06-01 | ✅ | — | ✅ | — | — | — | ✅ | — | C |
| `upsert_event_staff` | 25 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `upsert_guest_access_session` | 24 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `upsert_notification_preferences` | 15 | 2025-06-01 | ✅ | — | ✅ | — | ✅ | — | ✅ | — | A |
| `upsert_team_shift` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `user_has_permission` | 29 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |
| `validate_access_scan` | 27 | 2025-06-01 | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | — | A |
| `validate_access_scan_anon` | 27 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `validate_access_scan_temp` | 23 | 2025-06-01 | ✅ | — | — | — | — | — | — | ⚠️ | D |
| `validate_pass` | 27 | 2025-06-01 | ✅ | ✅ | — | — | ✅ | — | ✅ | — | A |
| `verify_team_badge` | 28 | 2025-06-01 | ✅ | — | — | — | ✅ | — | ✅ | — | B |

---

## Audits spéciaux Phase 1B

### `validate_access_scan_temp`

| Critère | Résultat |
|---------|----------|
| Client Mobile | — |
| Client Web | — |
| Edge Function | — |
| SQL interne | — |
| Trigger | — |
| Remplaçante | `validate_access_scan_anon` (mobile `scanner-temp-session.service.ts`) |
| **Verdict** | **Tier D — suppression autorisée** (migration 035) |

### `upsert_event_design_identity`

| Critère | Résultat |
|---------|----------|
| Client Web | ✅ `src/services/design.service.ts` |
| Client Mobile | — (creative engine 033) |
| SQL interne | — |
| **Verdict** | **Tier C — conserver, déprécier** · migrer Web vers `get_creative_studio` / 033 |

---

## RPC Tier D — file d'attente suppression

| RPC | Migration | Risque | Action Phase 1B |
|-----|-----------|--------|-----------------|
| `expire_scanner_temp_sessions` | 23 | Faible | ⏳ Vérification cloud requise |
| `get_public_ticketing` | 03 | Faible | ⏳ Vérification cloud requise |
| `get_wallet_smart_summary` | 26 | Faible | ⏳ Vérification cloud requise |
| `pass_zone_to_gate` | 27 | Faible | ⏳ Vérification cloud requise |
| `record_notification_delivery_event` | 15 | Faible | ⏳ Vérification cloud requise |
| `sync_scanner_offline_queue` | 05 | Faible | ⏳ Vérification cloud requise |
| `validate_access_scan_temp` | 23 | Faible | ✅ DROP migration 035 |
