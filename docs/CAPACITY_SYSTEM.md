# CAPACITY SYSTEM — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Chaque rôle affiche quantité · utilisés · restants · distribués · scannés.

---

## Modèle de données

| Métrique | Source | Description |
|----------|--------|-------------|
| **Quantité (configurés)** | `access_types_config` / `max_guests` | Plafond par rôle à la création |
| **Émis / créés** | table `invitations` | Accès générés |
| **Distribués** | `distributed_at` / statut sent | Accès envoyés à l'invité |
| **Utilisés / actifs** | `claimed` · pass actif | Accès acceptés |
| **Scannés** | `scanned_at` · statut scanned | Entrée validée terrain |
| **Restants** | `configured - issued` | Capacité disponible |

Service central : `services/hub-operations.service.ts` → `fetchHubParticipants`, `fetchHubInvitations`

---

## Affichage par écran

| Écran | Métriques visibles | Par rôle ? |
|-------|-------------------|------------|
| **Participants** | Configurés · Émis · distribués · actifs · restants | ✅ Oui |
| **Invitations** | Total · sent · used · pending · expired | ✅ Par rôle (breakdown) |
| **Billets** | Vendus · disponibles · revenus | ✅ Par tier |
| **Badges** | Générés · actifs | ✅ Par mission |
| **Hub hero** | Progress bar distribution / billetterie | Agrégé |
| **Pass digitaux** | Liste passes actifs | Par pass |

**Correctif 8.7** (`participants.tsx`) :
```
impact: « X distribués · Y actifs · Z restants »
nextAction: « Distribuer » si issued < configured
```

---

## Matrice audit rôles

| Rôle | Quantité | Distribués | Restants | Scannés |
|------|----------|------------|----------|---------|
| Standard | ✅ config | ✅ issued | ✅ calcul | ⚠️ agrégé invitations |
| VIP | ✅ | ✅ | ✅ | ⚠️ |
| VVIP | ✅ | ✅ | ✅ | ⚠️ |
| Sponsors | ✅ | ✅ | ✅ | ⚠️ |
| Partenaires | ✅ | ✅ | ✅ | ⚠️ |
| Staff / équipe | ✅ | ✅ badges | ✅ | ⚠️ via scanner global |

---

## Gaps résiduels

| Gap | Détail | Verdict |
|-----|--------|---------|
| « Scannés » par rôle dans Participants | Visible dans Invitations breakdown, pas dans ligne participants | **PARTIAL** |
| Rôles quantity = 0 masqués | Filtrés si `configured > 0 \|\| issued > 0` | Comportement voulu |

---

## Verdict Phase 8.7

**PARTIAL** — Quantité · distribués · restants · actifs OK par rôle. Compteur **scannés explicite par rôle** manquant dans Participants (présent dans module Invitations).

**Recommandation Phase 8.8** : ajouter `scanned` dans `HubParticipantsRow` sans nouveau backend.
