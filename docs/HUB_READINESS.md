# HUB READINESS — Phase 0.6

**Date :** 2025-06-01  
**Objectif :** Transformer le Hub Mother Card en centre opérationnel événementiel — 0 stub, 0 placeholder, données réelles uniquement.

**Navigation canon :** `lib/mother-card.ts` → `MOTHER_CARD_HUB_SECTIONS` (12 sections)  
**Layout unifié :** `HubScreenLayout` + `MotherCardHubNav` + `HubDataTable` + `HubModuleShell`  
**Service opérationnel :** `apps/mobile/services/hub-operations.service.ts`

---

## Matrice sections Hub

| SECTION | STATUT | ROUTE | SOURCE DE DONNÉES |
|---------|--------|-------|-------------------|
| **Aperçu** | ✅ RÉEL | `evenements/[id]/index.tsx` | `useExperienceHub` — hero, KPI, prochaine action, `HubPortalGrid` |
| **Invitations** | ✅ RÉEL | `invitations.tsx` | `invitations`, `access_types`, `event_metrics` via `fetchHubInvitations` |
| **Billets** | ✅ RÉEL | `billets.tsx` | `ticket_types`, `tickets`, `get_vendre_ticketing_analytics` via `fetchHubBillets` |
| **Participants** | ✅ RÉEL | `participants.tsx` | `access_types`, `invitations`, `universal_passes`, wizard config via `fetchHubParticipants` |
| **Badges** | ✅ RÉEL | `badges.tsx` | `team_badges`, `get_creative_studio` via `fetchHubBadges` |
| **Pass digitaux** | ✅ RÉEL | `pass-digitaux.tsx` | `digital_passes`, `universal_passes`, `wallet_passes` via `fetchHubDigitalPasses` |
| **Équipe** | ✅ RÉEL | `equipe.tsx` | `event-team.service` — dashboard, membres, annonces, org chart |
| **Scanner** | ✅ RÉEL | `scanner-share.tsx` | `event-scanner-share.service` — partage staff, devices, live stats |
| **Wallet** | ✅ RÉEL | `wallet.tsx` | `useExperienceHub` — finance RPC, inviter/vendre summary |
| **Partenaires** | 🟡 PARTIEL | `partenaires.tsx` | `fetchEventPartnerSummary` — campagnes & commissions (pas de CRUD partenaire) |
| **Statistiques** | ✅ RÉEL | `statistiques.tsx` | `useExperienceHub` — KPI, scanner, finance, partenaires |
| **Paramètres** | 🟡 PARTIEL | `parametres.tsx` | `fetchHubEventSettings` + `rpcArchiveExperience` — lecture + archivage (pas d'édition inline) |

### Hors nav principale (accessible via CTAs)

| ÉCRAN | STATUT | ROUTE | ACCÈS |
|-------|--------|-------|-------|
| **Studio créatif** | ✅ RÉEL | `studio.tsx` | Paramètres → Studio · Badges → Télécharger supports |

---

## Comptage critères de sortie Phase 0.6

| Critère | Avant 0.6 | Après 0.6 |
|---------|-----------|-----------|
| Écrans stub | 3 (`invitations`, `billets`, `parametres`) | **0** |
| Sections vides | 3 | **0** |
| Placeholders texte statique | 3 | **0** |
| Sections sans données réelles | 3 / 9 | **0** (2 partielles = données réelles, UX limitée) |
| Sections manquantes nav | 3 (participants, badges, passes) + partenaires hors nav | **0** |

---

## Navigation Hub — ordre Phase 0.6

```
Aperçu → Invitations → Billets → Participants → Badges → Pass digitaux
→ Équipe → Scanner → Wallet → Partenaires → Statistiques → Paramètres
```

Filtre universe :
- **INVITER** : masque Billets
- **VENDRE** : masque Invitations

---

## Index Hub — modèle portail

L'aperçu (`index.tsx`) n'est plus un mega-dashboard. Il conserve :

- Hero Mother Card (cover, titre, statut, lieu)
- Prochaine action (`resolveEventHubAction`)
- KPI clés (`HubKpiGrid`)
- Grille portail (`HubPortalGrid`) vers chaque module

Supprimé de l'index : duplications inviter/vendre/scanner/équipe/partenaires/finance détaillées (chacun a son écran).

---

## Fichiers clés Phase 0.6

| Fichier | Rôle |
|---------|------|
| `types/hub-operations.ts` | Types données opérationnelles |
| `services/hub-operations.service.ts` | Fetch Supabase sans mock |
| `components/experience-hub/HubScreenLayout.tsx` | Shell uniforme (nav, hero, loading/error) |
| `components/experience-hub/HubDataTable.tsx` | Tableaux opérationnels |
| `components/experience-hub/HubPortalGrid.tsx` | Grille portail index |
| `lib/mother-card.ts` | 12 sections nav |

---

## Dette résiduelle (hors scope 0.6)

| Item | Priorité | Phase |
|------|----------|-------|
| Paramètres — édition inline (`update_experience`) | Moyenne | 1+ |
| Partenaires — parité tracking Web | Moyenne | 1 |
| Studio — aligner `HubScreenLayout` | Basse | 1 |
| Cloud `verify:create-experience` | **Bloqueur Phase 1** | PRE-1 |
