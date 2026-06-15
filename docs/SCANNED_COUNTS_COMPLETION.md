# SCANNED COUNTS COMPLETION — Phase 8.7B

**Date** : 11 juin 2026  
**Objectif** : Afficher **scannés** par rôle dans Participants — funnel complet sur une ligne.

---

## Problème Phase 8.7

Participants affichait : configurés · distribués · actifs · restants — **sans scannés**.

Verdict 8.7 : **PARTIAL**.

---

## Correctif appliqué

### Service `fetchHubParticipants`

**Fichier** : `services/hub-operations.service.ts`

| Métrique | Source (données existantes) |
|----------|----------------------------|
| **créés** | `access_types_config` / `max_guests` → `configured` |
| **distribués** | `invitations.distributed_at` + statuts sent · `universal_passes` émis |
| **activés** | `claimed` · statut `claimed`/`opened`/`scanned` · pass `ACTIVE` |
| **scannés** | `invitations.scanned_at` · statut `scanned` · pass `used`/`scanned`/`USED` |

Helpers réutilisés : `isSent` · `isActivated` · `isScanned` (alignés sur module Invitations).

Aucun calcul manuel · aucune nouvelle RPC · aucune nouvelle table.

### Types

**Fichier** : `types/hub-operations.ts`

- `HubParticipantRow` : + `distributed` · `scanned`
- `HubParticipantsData` : + `totalDistributed` · `totalScanned`

### UI Participants

**Fichier** : `app/(tabs)/evenements/[id]/participants.tsx`

Ligne par rôle :

```
{N} créés · {N} distribués · {N} activés · {N} scannés · {N} restants
```

Stats globales : Configurés · Distribués · Scannés.

---

## Rôles couverts

Tous les rôles `PARTICIPANT_ROLES` avec `configured > 0` ou `issued > 0` :

Standard · VIP · VVIP · Sponsors · Partenaires · Artistes · Presse · Staff · Sécurité · Scanner · Accueil · etc.

Les rôles audit (Invité = Standard, Sponsor, Partenaire, Staff, Presse, Sécurité) sont inclus dès qu’ils sont configurés à la création.

---

## Funnel visuel

```
créés → distribués → activés → scannés
         (+ restants sur la même ligne)
```

---

## Verdict Phase 8.7B

**PASS** — Scannés visibles par rôle et en agrégat, sourcés depuis le scanner / invitations existants.
