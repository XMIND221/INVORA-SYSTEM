# PHASE 30 — Universal Access Engine

## Objectif

Fusionner invitations, billets, VIP, staff, média, partenaires et tous les accès en **un seul moteur** : l’**Universal Pass**.

Le scanner ne voit plus la source métier — seulement **accès autorisé** ou **accès refusé** (avec motif lisible).

---

## Migration

`supabase/migrations/20250601000027_universal_access_engine.sql`

```bash
npx supabase db push
```

### Tables

| Table | Rôle |
|-------|------|
| `pass_types` | Catalogue des types (INVITATION, BILLET, VIP, STAFF, …) + zones par défaut |
| `pass_zones` | Zones configurées par événement |
| `universal_passes` | **Source de vérité** — un pass = un accès |
| `pass_permissions` | Permissions optionnelles par pass |
| `pass_history` | Entrées / sorties / refus |
| `pass_audit_logs` | Audit immuable |

### Types de pass

`INVITATION`, `BILLET`, `VIP`, `STAFF`, `MEDIA`, `PARTENAIRE`, `ORGANISATEUR`, `BACKSTAGE`, `SPONSOR`, `PRESS`, `CUSTOM`

### États

`ISSUED`, `ACTIVE`, `CHECKED_IN`, `CHECKED_OUT`, `EXPIRED`, `CANCELLED`, `BLOCKED`, `REFUNDED`

### Zones

`main_entrance`, `vip`, `backstage`, `media`, `partners`, `private_area`, `organizers`

---

## QR unifié

Tous les passes utilisent le format :

```
invora://pass/{reference}
```

Exemple : `invora://pass/INV-ABC123`

Le mobile parse ce format via `lib/qr-payload.ts` (`parseUniversalPassUri`, `buildUniversalPassQr`).

---

## RPC sécurisées

| RPC | Description |
|-----|-------------|
| `issue_pass` | Émettre un pass manuel (organisateur) |
| `validate_pass` | **Moteur de validation** — règles + zones + multi-entrée |
| `cancel_pass` | Annuler |
| `revoke_pass` | Bloquer |
| `upgrade_pass` | Changer le type / zones |
| `transfer_pass` | Transférer le titulaire |
| `get_pass_history` | Historique complet |
| `resolve_universal_pass` | Résolution par référence |

### Compatibilité

- `validate_access_scan` → délègue à `validate_pass`
- `validate_access_scan_anon` → délègue à `validate_pass` (session temporaire Phase 28)
- Sync transparent depuis `invitations` / `tickets` via `sync_universal_pass_from_invitation` / `sync_universal_pass_from_ticket` au premier scan

---

## Moteur de validation

`validate_pass` vérifie :

1. Pass trouvé (sync legacy si besoin)
2. Événement non terminé
3. Statut (annulé, bloqué, remboursé, expiré)
4. **Zone autorisée** pour la porte scannée
5. **Entrées restantes** (`max_entries` / `entry_count`)
6. Signature / référence cohérente

Réponse scanner (exemple validé) :

```json
{
  "displayStatus": "VALID",
  "holderName": "Mamadou Ndiaye",
  "passTypeLabel": "VIP",
  "zoneAccess": [
    { "code": "vip", "label": "VIP Lounge" },
    { "code": "backstage", "label": "Backstage" }
  ],
  "denialMessage": null
}
```

Refus — messages en français simple (`denialMessage`) : *Pass expiré*, *Zone non autorisée*, *Accès déjà utilisé*, etc.

---

## Mobile

| Fichier | Rôle |
|---------|------|
| `lib/universal-pass.ts` | Mapping RPC → `ScannerValidationDisplay` |
| `lib/qr-payload.ts` | Parse `invora://pass/…` |
| `services/universal-pass.service.ts` | `validatePass`, `issuePass`, `getPassHistory` |
| `services/scanner.service.ts` | Utilise `validate_access_scan` (moteur universel) |
| `components/ScannerFullScreenResult.tsx` | Nom, type, **zones autorisées**, statut, heure |

---

## Résultat

- **Un seul moteur** d’accès
- **Un seul QR** INVORA PASS
- **Un seul chemin** de scan
- Inviter / Vendre / VIP / Staff / Média continuent de fonctionner sans rupture
