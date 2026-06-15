# ACCESS FLOW — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Contrôler création · quantité · distribution · scanner · suivi pour tous les rôles d'accès.

---

## Rôles supportés

Source : `lib/access-types.ts` → `PARTICIPANT_ROLES`

| Catégorie | Rôles |
|-----------|-------|
| Invités | Standard · VIP · VVIP · Sponsors · Partenaires · Artistes · Presse |
| Équipe | Staff · Sécurité · Scanner · Accueil · Photographe · Technicien |

---

## Cycle de vie accès

```
Configuration (create/participants)
  → Publication (access_types_config persisté)
  → Création accès (invitations / billets)
  → Distribution (WhatsApp · email · lien · QR)
  → Réception (wallet invité / pass public)
  → Scan terrain (scanner staff)
  → Suivi (hub invitations · participants · stats)
```

---

## Contrôles par étape

| Étape | Où | Mécanisme | Statut |
|-------|-----|-----------|--------|
| **Création config** | `create/participants.tsx` | Quantités par rôle · `buildAccessTypesPayload` | ✅ PASS |
| **Quantité** | `events.access_types_config` | max par code | ✅ PASS |
| **Émission** | `invitations.tsx` / `billets.tsx` | Création + envoi | ✅ PASS |
| **Distribution** | `SmartDistributionPanel` | Canaux WhatsApp · IG · email · QR · lien | ✅ PASS |
| **Scanner** | `scanner.tsx` · `scanner-share.tsx` | Scan + partage mission scanner | ✅ PASS |
| **Suivi** | `hub-operations.service.ts` | sent · used · pending · expired par rôle | ✅ PASS |

---

## Flux par univers

### Inviter

1. Hub → Invitations
2. Créer accès par rôle (Standard, VIP, …)
3. Distribuer via panel intelligent
4. Invité reçoit pass → wallet / lien public
5. Scan à l'entrée → statut `scanned`

### Vendre

1. Hub → Billets
2. Tiers billetterie liés aux rôles invités
3. Vente → pass digital
4. Scan billet → validation

---

## Rôles équipe (Staff · Sécurité · Scanner…)

| Action | Écran |
|--------|-------|
| Inviter équipe | `equipe.tsx` |
| Badges terrain | `badges.tsx` |
| Accès scanner | `scanner-share.tsx` |
| Mission staff publique | `public/team.tsx` |

---

## Gaps résiduels

| Gap | Impact | Verdict |
|-----|--------|---------|
| Rôle « Partenaire » accès vs module Partenaires commissions | Deux concepts — documenté dans hub | **PARTIAL** clarté |
| Presse / Artistes — pas d'écran dédié | Gérés via rôles génériques invitations | Acceptable |

---

## Verdict Phase 8.7

**PASS** — Création à suivi couverts pour tous les rôles configurés. Distribution et scanner opérationnels sans impasse.
