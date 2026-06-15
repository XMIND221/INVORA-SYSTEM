# MOTHER CARD ALIGNMENT — Phase PRE-1

**Date :** 2025-06-01  
**Objectif :** Confirmer une seule source de vérité pour la création Mother Card (aucune modification de code).

---

## 1. Flux canonique (Mobile — Wizard 8 étapes)

```
evenements/create/publish.tsx
  └─ useCreateMotherCard()
       └─ mother-card.service.ts → createMotherCard()
            └─ experience-publish.service.ts → publishExperienceFromMobile()
                 ├─ rpcCreateExperience()     [16 params — migration 034]
                 ├─ createTicketType()        [si universe vendre]
                 └─ rpcPublishExperience()
```

| Fichier | Rôle | RPC |
|---------|------|-----|
| `hooks/useCreateMotherCard.ts` | Hook mutation React Query | — |
| `services/mother-card.service.ts` | Point d'entrée métier Mother Card | délègue à publish |
| `services/experience-publish.service.ts` | Orchestration create + publish | `create_experience`, `publish_experience` |
| `services/experience.service.ts` | Appels RPC typés | `create_experience` (16), `publish_experience` |

**Écran :** `apps/mobile/app/(tabs)/evenements/create/publish.tsx` — bouton « Créer la Mother Card ».

---

## 2. Flux secondaire (Hub — activation brouillon)

```
evenements/[id]/index.tsx
  └─ useExperienceHub().publish
       └─ rpcPublishExperience(eventId)   [publish_experience uniquement]
```

| Contexte | Comportement |
|----------|--------------|
| Événement `draft` existant | Active via `publish_experience` sans recréer |
| Wizard complet | Non utilisé — le wizard passe par `useCreateMotherCard` |

**Divergence :** deux chemins d'entrée UI, mais le **create** complet ne passe que par le wizard. Le hub ne fait que **publier** un brouillon déjà créé (potentiellement via un autre flux ou données incomplètes Phase 34).

---

## 3. Flux Web (Studio Lovable — legacy)

```
publish-studio-experience.ts
  └─ createExperienceFromDraft() / publishExperienceFromDraft()
       └─ src/services/events.service.ts
            ├─ createExperience()  [9 params seulement — NON Phase 34]
            └─ publishExperience()
```

| Fichier | Statut |
|---------|--------|
| `src/features/event-engine/index.ts` | Orchestrateur web |
| `src/features/studio/publish-studio-experience.ts` | Studio publication |
| `src/services/events.service.ts` | **Signature legacy 9 params** |

---

## 4. Références legacy identifiées

| Symbole | Fichier | Imports actifs | Statut |
|---------|---------|----------------|--------|
| `usePublishExperience` | `hooks/usePublishExperience.ts` | **0** | `@deprecated` — mort |
| `publishExperienceFromMobile` | `experience-publish.service.ts` | mother-card + deprecated hook | Canon (mobile) |
| `publishExperience` (web) | `events.service.ts` | event-engine, studio | Legacy web |
| `publishExperienceFromDraft` | `event-engine/index.ts` | studio | Legacy web |
| `rpcPublishExperience` | `experience.service.ts` | hub + publish service | Canon (activation) |
| `hub.publish` | `useExperienceHub.ts` | hub index | Secondaire (draft) |

---

## 5. Post-publication (Hub provisioning)

Après `publish_experience`, le backend (migration 034) provisionne :

- Statut `published`
- Types d'accès via `seed_event_access_types`
- Colonnes créatives (`creative_category`, `selected_variant_name`, GPS, etc.)

Le hub mobile (`evenements/[id]/index.tsx`) charge ensuite :

- Finance via `useExperienceHub` → `get_organizer_finance_dashboard`, `get_vendre_ticketing_analytics`
- Scanner via `fetchScannerHubSummary`
- Partenaires via `fetchPartnerDashboard`

**Navigation hub :** `MotherCardHubNav` — routes sous `evenements/[id]/`.

---

## 6. Source de vérité — tableau récapitulatif

| Opération | Source de vérité | Aligné ? |
|-----------|------------------|----------|
| Création complète (wizard) | `useCreateMotherCard` → `mother-card.service` | ✅ Mobile canon |
| Create RPC | `experience.service.rpcCreateExperience` (16 params) | ✅ Mobile / Cloud |
| Publish RPC | `publish_experience` | ✅ Mobile + Web + Cloud |
| Activation brouillon hub | `useExperienceHub.publish` → `rpcPublishExperience` | ⚠️ Chemin parallèle |
| Création web studio | `events.service.createExperience` (9 params) | ❌ NON ALIGNÉ |
| Hook legacy | `usePublishExperience` | ❌ Mort (à supprimer Phase 1) |

---

## 7. Écarts bloquants Phase 1

1. **Web `create_experience` 9 params** — ne transmet pas `p_creative_category`, GPS, `p_selected_variant`, `p_access_types`.
2. **Double entrée publish mobile** — wizard (create+publish) vs hub (publish seul sur draft).
3. **`usePublishExperience`** — code mort encore présent (marqué deprecated Phase 0).

---

## 8. Verdict Mother Card

| Critère | Statut |
|---------|--------|
| Wizard mobile → Mother Card | ✅ ALIGNÉ |
| RPC create 16 params (mobile) | ✅ ALIGNÉ |
| RPC create 16 params (web) | ❌ NON ALIGNÉ |
| Publish unique RPC | ✅ ALIGNÉ |
| Source de vérité unique | ⚠️ PARTIEL (2 chemins mobile + web legacy) |
| Legacy supprimable identifié | ✅ Oui (Phase 1) |

**Verdict global Mother Card : PARTIEL**
