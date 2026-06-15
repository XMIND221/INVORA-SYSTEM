# WEB / MOBILE PARITY — Phase 0.5

| Module | Verdict | Détail |
|--------|---------|--------|
| **Expériences** | ✅ ALIGNÉ | `create_experience` 16 params Web + Mobile |
| **Mother Card** | ✅ ALIGNÉ | Mobile canon ; Web studio via même RPC |
| **Wallet** | ✅ ALIGNÉ | Mêmes RPC core ; mobile étendu (activity, smart summary) |
| **Scanner** | ✅ ALIGNÉ | Core identique ; mobile + temp session + staff sharing |
| **Partenaires** | ⚠️ PARTIEL | Web tracking complet ; mobile dashboard + retraits |
| **Finance** | ✅ ALIGNÉ | Mocks Web supprimés Phase 0.5 ; RPC strict |
| **Permissions** | ⚠️ PARTIEL | Mobile `permissions.service` ; Web auth directe |

---

## Détail par module

### Expériences — ALIGNÉ

| | Mobile | Web |
|-|--------|-----|
| Create | `experience.service.rpcCreateExperience` | `events.service.createExperience` |
| Params | 16 | 16 |
| Publish | `rpcPublishExperience` | `publishExperience` |

### Mother Card — ALIGNÉ

| | Mobile | Web |
|-|--------|-----|
| Entrée | Wizard `useCreateMotherCard` | Studio `publish-studio-experience` |
| Hub | `evenements/[id]/` | Pages Lovable event hub |
| Activation parallèle hub | ❌ Supprimée | N/A |

### Wallet — ALIGNÉ

| RPC | Mobile | Web |
|-----|:------:|:---:|
| `list_user_wallet_accesses` | ✅ | ✅ |
| `claim_access` | ✅ | ✅ |
| `reconcile_user_wallet` | ✅ | ✅ |
| `log_wallet_*` | ✅ | — |

### Scanner — ALIGNÉ

| RPC | Mobile | Web |
|-----|:------:|:---:|
| `validate_access_scan` | ✅ | ✅ |
| `get_scanner_session_context` | ✅ | ✅ |
| `get_scanner_live_stats` | ✅ | ✅ |
| Offline queue | ✅ | ✅ |
| Temp session / sharing | ✅ | — |

### Partenaires — PARTIEL

| RPC | Mobile | Web |
|-----|:------:|:---:|
| `get_partner_dashboard` | ✅ | ✅ |
| `record_partner_*` | — | ✅ |
| `ensure_partner_campaign` | — | ✅ |
| Withdrawals | ✅ | ✅ |

→ Même backend ; couverture client Web plus large (attendu : mobile = pilotage, web = acquisition).

### Finance — ALIGNÉ

| | Mobile | Web (post 0.5) |
|-|--------|----------------|
| Quotes | RPC throw | RPC throw |
| Balance | RPC throw | RPC throw |
| Mocks | ❌ | ❌ supprimés |
| Ledger / payouts | RPC | RPC (`get_financial_ledger`, `list_organizer_payout_requests`) |

### Permissions — PARTIEL

| | Mobile | Web |
|-|--------|-----|
| `get_user_permissions` | ✅ | — |
| `switch_active_role` | ✅ | — |
| Supabase Auth session | ✅ | ✅ |
