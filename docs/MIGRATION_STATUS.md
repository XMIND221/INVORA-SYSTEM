# Supabase — État des migrations (Phase 0)

> Projet lié : `njucvyxucacgiztaczkn` (voir `package.json` scripts)

## Inventaire local

**35 fichiers** dans `supabase/migrations/` (000 → 034, sans trou).

| Version | Fichier | Domaine |
|---------|---------|---------|
| 000 | `initial_schema.sql` | Base |
| 001 | `remaining_tables.sql` | `audit_logs`, profils |
| 002 | `inviter_engine.sql` | INVITER |
| 003 | `vendre_engine.sql` | VENDRE |
| 004 | `partner_engine.sql` | Partenaires v1 |
| 005 | `scanner_engine.sql` | Scanner base |
| 006 | `wallet_access_engine.sql` | Wallet |
| 007 | `design_engine.sql` | Design templates |
| 009 | `business_finance_engine.sql` | Finance + `finance_audit_log` |
| 010 | `payments_checkout_engine.sql` | Paiements + `payment_audit_log` |
| 011 | `source_of_truth_events.sql` | `create_experience` v1 |
| 012 | `ticketing_wallet_engine.sql` | Billets wallet |
| 013 | `partner_engine_real.sql` | `partner_commission_audit` |
| 014 | `scanner_production_real.sql` | `scanner_security_events`, `scan_logs` |
| 015 | `notifications_communication_engine.sql` | Notifications |
| 016–017 | fixes + cron | Notifications |
| 018 | `fix_create_experience_gen_random.sql` | Fix RPC |
| 019 | `scanner_dashboard_stats.sql` | Stats scanner |
| 020 | `finance_engine_phase22.sql` | Dashboard finance |
| 021 | `roles_permissions_engine.sql` | Rôles + audit |
| 022 | `production_security_hardening.sql` | Sécurité |
| 023 | `passwordless_zero_friction.sql` | Auth |
| 024 | `guest_mode_digital_passes.sql` | Pass public |
| 025 | `scanner_staff_sharing_engine.sql` | Partage scanner |
| 026 | `smart_wallet_premium.sql` | Wallet premium logs |
| 027 | `universal_access_engine.sql` | `pass_audit_logs` |
| 028 | `event_team_management.sql` | `team_audit_logs` |
| 029 | `backend_hotfix_auth_passes_finance.sql` | Hotfix |
| 030 | `finance_dashboard_volatile_fix.sql` | Fix volatile |
| 031 | `scanner_session_context_volatile_fix.sql` | Fix volatile |
| 032 | `digest_and_scanner_overload_fix.sql` | Fix |
| **033** | `creative_engine.sql` | Templates créatifs, `create_experience` étendu |
| **034** | `experience_creator_v2.sql` | **Signature unique 16-param** |

## RPC critiques — alignement attendu

| RPC | Migration requise | Mobile | Web |
|-----|-------------------|--------|-----|
| `create_experience` (16 params) | **033 + 034** | ✅ appelle 16 params | ❌ 9 params |
| `publish_experience` | 011 | ✅ | ✅ |
| `get_organizer_finance_dashboard` | 020, 030 | ✅ | — |
| `get_vendre_ticketing_analytics` | 003+ | ✅ hub | — |
| `validate_access_scan` | 005, 014 | ✅ | — |

## Vérification Cloud (Phase 0)

| Test | Résultat | Date |
|------|----------|------|
| `node scripts/verify-create-experience-rpc.mjs` | **NON EXÉCUTÉ** — manque `.env` (`VITE_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) | 2026-06-01 |
| `supabase db push` | Non exécuté (pas de credentials shell) | — |
| `supabase migration list` | Non exécuté | — |

### Statut Cloud (à confirmer manuellement)

| Migration | Présente locale | Cloud (estimé doc Phase 34) | Bloquant |
|-----------|-----------------|----------------------------|----------|
| 033 | ✅ | ⚠️ **À vérifier** | Creative templates |
| 034 | ✅ | ⚠️ **À vérifier** | `create_experience` mobile |
| 001–032 | ✅ | Probablement ✅ (prod partielle) | — |

**Symptôme si 034 absente Cloud :** `PGRST202` — fonction `create_experience` introuvable avec params créateur V2.

## Tables / vues audit (spec Phase 0.10)

| Nom spec | Objet réel | Migration |
|----------|------------|-----------|
| `audit_logs` | `audit_logs` | 001 |
| `security_logs` | `scanner_security_events` | 014 |
| `event_logs` | `scan_events` (view) | 014 |
| `scan_logs` | `scan_logs` (view) | 014 |
| `payment_logs` | `payment_audit_log` | 010 |
| `partner_logs` | `partner_commission_audit` | 013 |

## Action requise avant Phase 1

```bash
# Avec .env configuré
npm run supabase:link
npm run supabase:db:push
npm run supabase:verify:create-experience
```

Puis mettre à jour ce document avec statut Cloud confirmé.
