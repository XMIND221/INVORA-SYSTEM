# PHASE 1B REPORT — RPC Rationalization

**Date :** 2025-06-07  
**Mission :** Transformer 197 RPC en registre maîtrisé, documenté et maintenable.

---

## Verdict

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 1B — RPC RATIONALIZATION                              ║
║  STATUT : ✅ CRITÈRES ATTEINTS                                ║
║                                                              ║
║  Catalogue RPC documenté     : docs/RPC_CATALOG.md           ║
║  Matrice de risque           : docs/RPC_RISK_MATRIX.md       ║
║  Audit automatique           : scripts/audit-rpc-phase1b.mjs ║
║  Tier D traité               : 1 suppression validée          ║
║  Aucune suppression risquée  : ✅                             ║
╚══════════════════════════════════════════════════════════════╝
```

| Critère de sortie | État |
|-------------------|------|
| Catalogue RPC documenté | ✅ `docs/RPC_CATALOG.md` (197 entrées) |
| Aucune RPC inconnue | ✅ inventaire migrations exhaustif |
| Aucune suppression risquée | ✅ 1 seul DROP (preuve totale) |
| Tier D traité | ✅ `validate_access_scan_temp` |
| Build PASS | ✅ |
| Typecheck PASS | ✅ |
| Tests PASS | ✅ |

---

## 1. Inventaire

| Métrique | Valeur |
|----------|-------:|
| **RPC total** | 197 |
| Appelées client (Web/Mobile/Edge/Scripts) | 111 |
| SQL interne uniquement | 79 |
| Triggers / helpers | 7+ |

### Classification Tier

| Tier | Count | Description | Action |
|------|------:|-------------|--------|
| **A** | 108 | Critiques produit | Interdiction suppression |
| **B** | 78 | Indirectes (SQL, trigger, ledger, audit) | Conserver |
| **C** | 4 | Legacy / remplacées | Déprécier |
| **D** | 7 | Mortes (0 référence totale) | Suppression si preuve |

---

## 2. RPC supprimées

| RPC | Migration DROP | Risque | Preuve |
|-----|----------------|--------|--------|
| `validate_access_scan_temp` | `20250601000035` | Faible | 0 client · 0 SQL · 0 trigger · remplacée par `validate_access_scan_anon` |

**Total supprimées Phase 1B : 1**

---

## 3. RPC dépréciées (Tier C — conserver)

| RPC | Migration | Client actif | Migration cible |
|-----|-----------|--------------|-----------------|
| `upsert_event_design_identity` | 007 | Web `design.service.ts` | Creative Engine 033 |
| `calculate_invora_commission` | 003 | Web `vendre.service.ts` | Unifier naming vendre |
| `get_finance_report` | 009 | Web + Mobile | `get_organizer_finance_dashboard` |
| `mark_invitation_opened` | 002/015 | Web `inviter.service.ts` | Pattern inviter.service unifié |

> **Règle respectée :** `upsert_event_design_identity` non supprimée — encore utilisée Web. Migration creative 033 requise avant dépréciation.

---

## 4. Tier D — file d'attente (non supprimées)

Ces RPC sont classées mortes côté client mais **non supprimées** faute de preuve cloud ou usage infrastructure prévu :

| RPC | Raison conservation |
|-----|---------------------|
| `expire_scanner_temp_sessions` | Cron pg_cron prévu (Phase 26) |
| `get_public_ticketing` | Audit vendre requis — possible doublon `list_public_ticket_types` |
| `get_wallet_smart_summary` | Branchement mobile wallet premium à venir |
| `pass_zone_to_gate` | Utilitaire complémentaire `gate_to_pass_zone` (SQL actif) |
| `record_notification_delivery_event` | Webhooks notification future |
| `sync_scanner_offline_queue` | Remplacée par `sync_scanner_offline_batch` — vérifier logs cloud |

---

## 5. Audits spéciaux

### `validate_access_scan_temp`

```
Client Mobile  : —
Client Web     : —
Edge Function  : —
SQL interne    : —
Trigger        : —
Remplaçante    : validate_access_scan_anon
→ Tier D · DROP autorisé · migration 035
```

### `upsert_event_design_identity`

```
Client Web     : ✅ src/services/design.service.ts
Client Mobile  : — (utilise get_creative_studio / 033)
→ Tier C · Conserver · migrer Web avant dépréciation
```

---

## 6. Dette restante

| Item | Priorité | Phase cible |
|------|----------|-------------|
| Migrer Web `design.service.ts` → creative 033 | Haute | 2 |
| 6 RPC Tier D en attente vérification cloud | Moyenne | 1C |
| 67 RPC non appelées client mais SQL-internes (Tier B) | Basse | — documentées |
| Régénérer `database.generated.ts` post-DROP | Haute | post-deploy |

---

## 7. Artefacts livrés

| Fichier | Rôle |
|---------|------|
| `docs/RPC_CATALOG.md` | Catalogue complet 197 RPC |
| `docs/RPC_RISK_MATRIX.md` | Matrice risque suppressions |
| `docs/.rpc-audit/catalog.json` | Données machine audit |
| `scripts/audit-rpc-phase1b.mjs` | Audit reproductible |
| `scripts/generate-rpc-docs.mjs` | Génération docs |
| `supabase/migrations/20250601000035_drop_validate_access_scan_temp.sql` | DROP validé |

---

## 8. Suite — PHASE 2 proposée

Lorsque Phase 1B est validée en production :

### PHASE 2 — PREMIUM EXPERIENCE ENGINE

Objectif : transformer INVORA d'une plateforme fonctionnelle en plateforme premium mémorable.

- DNA graphiques par catégorie
- Variantes réelles + supports premium
- Affiches intelligentes · billets premium · badges premium
- Univers visuels par catégorie
- Moteur créatif avancé (migration `upsert_event_design_identity` → 033)
- Expérience utilisateur haut de gamme

---

*Généré Phase 1B — RPC Rationalization · INVORA V2*
