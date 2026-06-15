# Sécurité & logs — Cartographie (Phase 0)

## Tables / vues audit (Postgres)

| Objet | Type | Migration | Écriture | Lecture mobile |
|-------|------|-----------|----------|----------------|
| `audit_logs` | table | 001, 011, 021 | RPC `create_experience`, `log_security_event`, triggers | ❌ direct |
| `scanner_security_events` | table | 014 | trigger scan anti-fraude | ❌ |
| `scanner_audit_log` | table | 005 | RPC validate scan | ❌ |
| `scan_logs` | view | 014 | — | ❌ |
| `payment_audit_log` | table | 010 | webhook / RPC paiement | ❌ |
| `partner_commission_audit` | table | 013 | ledger partner | ❌ |
| `finance_audit_log` | table | 009 | settlements | ❌ |
| `pass_audit_logs` | table | 027 | universal pass | ❌ |
| `team_audit_logs` | table | 028 | équipe | ❌ |
| `wallet_activity_logs` | table | 026 | wallet actions | via RPC |
| `wallet_share_logs` | table | 026 | partages | via RPC |
| `scanner_share_logs` | table | 025 | partage scanner | via RPC |

## Mobile — qui écrit

| Mécanisme | Fichier | RPC / action |
|-----------|---------|--------------|
| Route denied | `RouteGuard.tsx`, `useTabRouteProtection.ts` | `logSecurityEvent({ action: 'route_denied' })` |
| Wallet activity | `wallet-activity.service.ts` | `log_wallet_activity` |
| Scan validation | `scanner.service.ts` | `validate_access_scan` → audit serveur |
| Offline scan queue | `scanner-offline-queue.service.ts` | sync batch → serveur |
| Permissions | `permissions.service.ts` | `log_security_event` wrapper |

## Mobile — qui lit

| Donnée | Source | UI |
|--------|--------|-----|
| Scan history | `scanner.service` / RPC | `ScannerHistoryList` |
| Scanner stats | `get_scanner_live_stats` | `ScannerFieldStats` |
| Finance audit | — | **non exposé** |
| Security events | — | **non exposé** |
| `audit_logs` | — | **non exposé** |

## Edge Functions (écriture audit)

| Function | Table cible |
|----------|-------------|
| `audit-log` | `audit_logs` |
| `validate-scan` | scans + audit |
| `scanner-validate-access` | scanner_audit |

## Écarts spec vs implémentation

| Spec Phase 0.10 | Réalité |
|-----------------|---------|
| `security_logs` | → `scanner_security_events` + RPC `log_security_event` |
| `event_logs` | → `scan_events` view + `audit_logs` entity_type=event |
| `payment_logs` | → `payment_audit_log` |
| `partner_logs` | → `partner_commission_audit` |

**Pas de table unifiée `event_logs` transverse.**

## Zones ignorées (gaps)

| Zone | Gap |
|------|-----|
| `scanner_security_events` | DB peuplée, **aucun dashboard mobile** |
| `payment_audit_log` | Organisateur ne voit pas audit paiements |
| `partner_commission_audit` | Résumé seulement via finance dashboard |
| Offline scan | `auditId: ''` côté client jusqu'à sync |

## RLS

- Tables audit : policies **deny direct** + écriture RPC `SECURITY DEFINER` ✅
- Pattern conforme production (migrations 022, 027, 028)

## Recommandations Phase 2+

1. Vue unifiée `event_audit_timeline` (union scan + payment + partner + team)
2. Section Paramètres hub → « Journal d'activité » (lecture RPC)
3. UI alertes `scanner_security_events` pour organisateur
4. Documenter mapping spec ↔ tables dans `SECURITY.md` racine
