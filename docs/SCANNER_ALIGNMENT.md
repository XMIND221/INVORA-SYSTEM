# SCANNER ALIGNMENT — Phase 0.5

---

## Flux core (Mobile = Web = Backend)

```
Scanner UI
  → scanner.service.validateAccessScan()
    → RPC validate_access_scan(p_event_id, p_pass_reference, p_gate_code, p_device_id)
      → universal pass engine (migration 027)
```

| Composant | Mobile | Web | Cloud |
|-----------|:------:|:---:|:-----:|
| Session | `get_scanner_session_context` | ✅ | ✅ |
| Validation | `validate_access_scan` | ✅ | ✅ |
| Stats live | `get_scanner_live_stats` | ✅ | ✅ |
| Historique | `get_scanner_history` | ✅ | ✅ |
| Analytics terrain | `get_scanner_field_analytics` | ✅ | ✅ |
| Recherche | `search_access_for_scan` | ✅ | ✅ |
| Offline queue | `enqueue_scanner_offline_scan` + `sync_scanner_offline_batch` | ✅ | ✅ |

---

## validate_pass

| | Mobile | Web | Backend |
|-|--------|-----|---------|
| RPC `validate_pass` | `universal-pass.service.ts` | — | migration 027 |
| Usage | Admin / issue pass | N/A | SECURITY DEFINER |

`validate_access_scan` appelle la logique universelle en interne — **flux scanner = `validate_access_scan`**, pas `validate_pass` direct côté UI scanner.

---

## Scanner sharing (mobile)

| RPC | Service |
|-----|---------|
| `create_event_scanner_share` | `event-scanner-share.service.ts` |
| `list_event_scanner_shares` | ✅ |
| `revoke_event_scanner_share` | ✅ |
| `list_event_scanner_devices` | ✅ |
| `get_event_scanner_staff_dashboard` | ✅ |

Route hub : `evenements/[id]/scanner-share.tsx` — **Réelle**.

---

## Scanner session temporaire (mobile)

| RPC | Service |
|-----|---------|
| `activate_scanner_temp_session` | `scanner-temp-session.service.ts` |
| `get_scanner_temp_session_context` | ✅ |
| `validate_access_scan_anon` | ✅ (guest / temp) |

Web : non implémenté (mobile-only, intentionnel).

---

## Scanner gates

- Type : `ScannerGateCode` (`main`, `vip`, `backstage`, etc.)
- Mapping : `pass_zone_to_gate` / `gate_to_pass_zone` (migration 027)
- Passé en `p_gate_code` à `validate_access_scan`
- Default client : `'main'`

---

## Edge Function

`scanner-validate-access` → proxy `validate_access_scan` (service role).

---

## Mapping client

| Mobile | Web |
|--------|-----|
| `mapUniversalPassValidation` | `mapRpc` local |

Même structure de réponse RPC — mappers équivalents.

---

## Verdict

**✅ ALIGNÉ** — Mobile et backend utilisent les mêmes flux core. Extensions mobile (sharing, temp) sans divergence backend.
