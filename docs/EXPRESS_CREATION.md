# Express Creation — Phase 8 Sprint 2

## Objectif

Passer de ~8m40 à **< 3 minutes** avant publication.

## Mode Express (défaut)

4 étapes :

1. **Univers** — catégorie + smart defaults (`applyCategorySmartDefaults`)
2. **Photo** — optionnelle (skip autorisé)
3. **Infos** — titre, date, heure (+ champs optionnels)
4. **Mother Card** — publication

INVORA complète automatiquement via `applyExpressFinalizeDefaults` :

- Variante + sous-style (smart-create-engine)
- Rôles + quantités par catégorie
- Capacités + accès
- Univers inviter/vendre
- Lieu « Lieu à confirmer » si absent
- Date +30 jours si absente

## Mode complet

Toggle sur l'écran catégorie : **8 étapes** (wizard existant).

## Mesure

- `lib/create-timing.ts` — timer AsyncStorage
- Affichage post-publication : « Créé en X min Y s » sur `MotherCardPublishReveal`

## Fichiers clés

- `lib/create-steps.ts` — `EXPRESS_CREATE_STEPS`
- `contexts/ExperienceCreateContext.tsx` — `expressMode`
- `hooks/useCreateExperience.ts` — reset + express par défaut
- `app/(tabs)/evenements/create/info.tsx` — skip vers publish

## Cible

| Métrique | Cible |
|----------|-------|
| Étapes visibles | 4 |
| Temps médian | < 3 min |
| Blocage lieu GPS | Non (express) |

## Test manuel

1. Nouvelle Mother Card depuis accueil
2. Choisir Mariage → photo skip → titre + date → Publier
3. Vérifier durée affichée < 3 min
