# PHASE 18 — Experience Creation Engine (Mobile)

**Date :** 1 juin 2026  
**Périmètre :** `apps/mobile/` — création et publication d’expérience sans le Web

---

## Objectif

Parcours mobile complet : **Créer → Configurer → Vérifier → Publier → Hub expérience**, entièrement connecté à Supabase (RPC + tables existantes).

---

## Parcours (4 écrans)

| Étape | Route | Contenu |
|-------|-------|---------|
| 1 · Univers | `evenements/create/` | Cartes INVITER / VENDRE |
| 2 · Infos | `evenements/create/info` | Titre, description, date, heure, lieu, catégorie, capacité, couverture |
| 3 · Config | `evenements/create/config` | INVITER : accès + devis RPC · VENDRE : prix/qty + commission RPC |
| 4 · Récap | `evenements/create/recap` | Résumé + **Publier l’expérience** → hub `[id]` |

---

## Accès

- **Accueil** : CTA principal `➕ Créer une expérience`
- **Expériences** : même CTA en tête de liste + empty state
- Action rapide **Créer** → `/(tabs)/evenements/create`

---

## Services

| Fichier | Rôle |
|---------|------|
| `experience.service.ts` | `create_experience`, `update_experience`, `publish_experience`, `ticket_types` |
| `experience-pricing.service.ts` | `calculate_inviter_pricing_quote`, `calculate_vendre_pricing_quote` |
| `experience-publish.service.ts` | Orchestration upload couverture → create → ticket (VENDRE) → publish |
| `cover-upload.service.ts` | Storage bucket `event-media` |

---

## État & données

- Draft partagé : `ExperienceCreateContext`
- Publication : `usePublishExperience` (React Query mutation, invalidation `organizer-events`)
- États UI : `LoadingState`, `ErrorState`, `OfflineState`, `SuccessState`, `EmptyState` (selon écran)

---

## Tarification (RPC, pas de logique UI)

- **INVITER** : paliers 1–15 → 501+ accès, total + unitaire + prochain palier
- **VENDRE** : commission par tranche de prix billet, net organisateur en temps réel

---

## Publication Supabase

1. Upload couverture (si choisie)
2. `create_experience` — visibilité `private` (INVITER) / `public` (VENDRE)
3. VENDRE : insert `ticket_types`
4. `publish_experience` → `status = published`
5. `router.replace` vers `/(tabs)/evenements/[eventId]`

---

## Fichiers ajoutés / modifiés

**Nouveau**
- `app/(tabs)/evenements/create/_layout.tsx`
- `app/(tabs)/evenements/create/index.tsx`
- `app/(tabs)/evenements/create/info.tsx`
- `app/(tabs)/evenements/create/config.tsx`
- `app/(tabs)/evenements/create/recap.tsx`
- `contexts/ExperienceCreateContext.tsx`
- `types/experience-create.ts`
- `lib/experience-validation.ts`
- `services/experience.service.ts`
- `services/experience-pricing.service.ts`
- `services/experience-publish.service.ts`
- `services/cover-upload.service.ts`
- `hooks/usePublishExperience.ts`
- `components/states/SuccessState.tsx`

**Modifié**
- `evenements/_layout.tsx` — stack `create`
- `accueil.tsx`, `evenements/index.tsx` — CTA création
- `package.json` — `expo-image-picker`

**Non modifié (contrainte phase)** : Scanner, Wallet, Compte, navigation 4 onglets, design system.

---

## Prérequis cloud

RPCs et bucket doivent être déployés :

```bash
npx supabase db push
```

Vérifier : `create_experience`, `publish_experience`, `calculate_inviter_pricing_quote`, `calculate_vendre_pricing_quote`, bucket `event-media`.

---

## Test iPhone

1. Accueil → **➕ Créer une expérience**
2. Choisir INVITER ou VENDRE
3. Remplir infos + config (voir calculs live)
4. Récap → **Publier l’expérience**
5. Ouverture automatique du hub expérience (`published`)

```bash
cd apps/mobile
npm run typecheck
npx expo start
```
