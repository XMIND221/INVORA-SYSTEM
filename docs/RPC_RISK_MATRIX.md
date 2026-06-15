# RPC RISK MATRIX — Phase 1B

Matrice de risque pour toute suppression ou dépréciation RPC.

## Échelle

| Niveau | Signification |
|--------|---------------|
| **Faible** | 0 dépendance confirmée · DROP safe après migration dédiée |
| **Moyen** | Legacy ou remplacement partiel · migration client requise avant DROP |
| **Élevé** | Infrastructure future (cron, webhook) · ne pas supprimer |
| **Critique** | Produit core · interdiction suppression |

---

## Suppressions potentielles

| RPC | Risque | Raison | Action recommandée |
|-----|--------|--------|-------------------|
| `pass_zone_to_gate` | Faible | Utilitaire inverse de gate_to_pass_zone (utilisé en SQL) | Conserver ou fusionner avec gate_to_pass_zone |
| `validate_access_scan_temp` | Faible | 0 référence client/SQL/trigger ; remplacée par validate_access_scan_anon | DROP migration 035 |
| `expire_scanner_temp_sessions` | Moyen | Prévue pour cron pg_cron ; pas encore planifiée en migration | Conserver jusqu'à cron actif |
| `get_public_ticketing` | Moyen | Remplacée par list_public_ticket_types ; types générés encore | Déprécier après audit vendre |
| `get_wallet_smart_summary` | Moyen | 0 client actuel ; prévue Phase 26 wallet premium | Conserver — branchement mobile à venir |
| `sync_scanner_offline_queue` | Moyen | Remplacée par sync_scanner_offline_batch mais GRANT encore actif | Vérifier logs cloud 30j |
| `calculate_invora_commission` | Moyen | Legacy — encore appelée client ou doublon | Déprécier, migrer creative/inviter |
| `get_finance_report` | Moyen | Legacy — encore appelée client ou doublon | Déprécier, migrer creative/inviter |
| `mark_invitation_opened` | Moyen | Legacy — encore appelée client ou doublon | Déprécier, migrer creative/inviter |
| `upsert_event_design_identity` | Moyen | Legacy — encore appelée client ou doublon | Déprécier, migrer creative/inviter |
| `record_notification_delivery_event` | Élevé | Prévue webhooks notification ; 0 client aujourd'hui | Conserver — intégration webhook future |
| `create_experience` | Critique | RPC produit core — suppression interdite | Conserver |
| `validate_pass` | Critique | RPC produit core — suppression interdite | Conserver |
| `validate_access_scan` | Critique | RPC produit core — suppression interdite | Conserver |
| `get_user_permissions` | Critique | RPC produit core — suppression interdite | Conserver |
| `create_partner_withdrawal_request` | Critique | RPC produit core — suppression interdite | Conserver |
| `process_payment_webhook` | Critique | RPC produit core — suppression interdite | Conserver |
| `initiate_vendre_checkout` | Critique | RPC produit core — suppression interdite | Conserver |

---

## Tier A — RPC critiques (extrait)

Ces RPC sont **interdites de suppression** :

- `create_experience`
- `create_partner_withdrawal_request`
- `get_user_permissions`
- `initiate_vendre_checkout`
- `process_payment_webhook`
- `validate_access_scan`
- `validate_pass`

---

## Règle absolue

> Interdiction de supprimer une RPC uniquement parce qu'elle n'est pas appelée depuis React.  
> Preuve d'inutilisation = 0 client + 0 SQL + 0 trigger + 0 Edge + 0 cron + 0 migration future documentée.
