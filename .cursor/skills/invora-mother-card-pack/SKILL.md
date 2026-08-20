---
name: invora-mother-card-pack
description: >-
  Integrate official INVORA Mother Card ZIP packs into the mobile app (assets,
  create flow steps 1/2/6, theme palette). Use when the user provides a Mother
  Cards ZIP, famille pack, sous-catégorie assets, or asks to integrate visual
  packs without redesign.
---

# INVORA — Intégration pack Mother Cards (ZIP)

Quand l’utilisateur fournit un ZIP Mother Cards, **suivre ce protocole**. Ne pas redécouvrir, ne pas redesign, ne pas reposer les mêmes questions.

## Règles absolues

- Ne **pas** modifier / recréer / remplacer les visuels du ZIP.
- Ne **pas** toucher Supabase, paiements, backend (sauf tags metadata création déjà prévus).
- Ne **pas** développer de features hors intégration pack.
- Conserver logo · QR · typo · couleurs · compositions · marges du pack.
- Image JPG = fond ; la **vraie carte** = composition pack (voile + layout + brand chrome).

## Structure assets (obligatoire)

```
apps/mobile/assets/mother-cards/<famille-slug>/
├── <sous-cat>/
│   └── mother-<nom>.jpg   # fichiers officiels, hash = ZIP
└── README.md
```

Exemple validé — Famille & Célébrations :

```
famille-celebrations/
├── mariage/mother-mariage.jpg
├── bapteme/mother-bapteme.jpg
├── anniversaire/mother-anniversaire.jpg
├── baby-shower/mother-babyshower.jpg
└── communion/mother-communion.jpg
```

- 1 dossier **indépendant** par sous-catégorie.
- Copier les JPG **tels quels** (vérifier SHA256 vs ZIP).
- Pas de doublons `mother-card.jpg` alias.

## Catalogue TypeScript

Créer / étendre :

- `apps/mobile/lib/mother-cards/<famille>-pack.ts`
- Ré-exporter via `apps/mobile/lib/mother-cards/index.ts`

Le pack doit exposer :

- `FAMILY_ID` (stable, ex. `famille_ceremonies`)
- `FAMILY_LABEL` officiel
- métadonnées par carte : `id`, `serial`, `category`, `tagline`, `ambiance`, `layout`, `glow`, `palette[]`, `assetPath`
- `require('@/assets/...')` Metro **statiques**
- `imageUri()` via `resolveMotherCardAssetUri` (web-safe, pas `Image.resolveAssetSource` seul)
- `*CardByLabel(label)` + `officialMotherCardByLabel` (agrégateur multi-packs)

Brancher dans `invora-v1-families.ts` : images famille + variantes = URIs pack (plus d’Unsplash pour ce pack).

`subcategoryImageForSlug` : en V1 INVITER, **prioriser** le catalogue V1 / packs locaux.

## Flux création (comportement produit figé)

### Étape 1 — Type d’événement

- Liste familles : vignette = image pack si dispo.
- Sheet famille : chaque sous-cat = vignette ZIP + serial + tagline.
- Au select : draft prérempli `coverUrl = variant.image`, `photoSkipped = true`, reset `packThemeColor/Name`.

### Étape 2 — Photo

- Afficher **`PackMotherCard`** (composition ZIP), **pas** Essence/OfficialInvoraCard.
- Image = pack ou photo user.
- Galerie / appareil remplacent le fond ; « Remettre la Mother Card officielle » restaure le ZIP.
- Continuer possible avec le visuel pack.

### Étape 6 — Publier

- **Grand aperçu hero** de `PackMotherCard` + infos live (titre, date, lieu, organisateur).
- Bandeau meta UI (Quand / Où / Accès) **neutre** — ne suit **pas** la palette.
- CTA Publier **neutre** (inviter/vendre) — ne suit **pas** la palette.
- Pastilles palette **cliquables uniquement sur la carte** :
  - thème = contenu carte seulement (badge, logo, index, cadre, QR, ligne déco)
  - **jamais** l’image
  - **jamais** l’UI autour (bouton, titres écran, facts)
  - lisibilité : voile toujours le ton le plus sombre du pack ; titres restent ivoire ; pastille trop sombre → accent lisible dérivé
  - affordance : bandeau « Touchez pour choisir », pastilles plus grandes, pulse léger, check actif
- Persister `packThemeColor` + `packThemeName` via `event-create-metadata` tags `pack_theme` / `pack_theme_name`.

## Composants clés

Dispatcher : `apps/mobile/components/mother-cards/PackMotherCard.tsx`  
→ étapes 2 et 6 utilisent **toujours** `PackMotherCard` (jamais l’image seule).

| Pack | Rendu |
|------|--------|
| Famille & Célébrations | `OfficialPackMotherCard` |
| Culture & Tradition | `HeritagePackMotherCard` |
| Éducation & Jeunesse | `EducationPackMotherCard` |
| Prestige & Privé | `PrestigePackMotherCard` |
| Associations & Communautés | `CommunityPackMotherCard` — CardChrome + **7 layouts** (editorial, manifesto, postcard, globe, blueprint, stamp, ribbon) |

Si le ZIP a une composition **différente**, **porter** le rendu officiel dans un composant dédié — ne pas forcer `OfficialPackMotherCard` (sinon on ne voit que le JPG).

Props communes : `card`, `imageUri`, `live?`, `themeColor?`, `themeSelectable?`, `onSelectTheme?`, `size`, `maxHeight?`  
Metas : `card.heritage` · `card.education` · `card.prestige` · `card.community`.

## Checklist fin d’intégration (chaque ZIP)

1. Tous les assets du ZIP présents, tailles/hash OK, **aucun conflit de nom**.
2. Dossiers par sous-catégorie OK.
3. Famille visible uniquement quand choisie à l’étape 1.
4. Étape 2 = vraie carte pack + photo changeable.
5. Étape 6 = grand aperçu + live fields + palette carte seule.
6. Pas de régression autres familles (Unsplash / fallback Essence reste pour packs non fournis).
7. Lint clean sur fichiers touchés.

## Déjà livré (ne pas refaire)

| Pack | Family id | Status |
|------|-----------|--------|
| Famille & Célébrations | `famille_ceremonies` | Intégré |
| Culture & Tradition | `culture_tradition` | Intégré (`HeritagePackMotherCard`) |
| Éducation & Jeunesse | `education_jeunesse` | Intégré (`EducationPackMotherCard`) |
| Prestige & Privé | `prestige_prive` | Intégré (`PrestigePackMotherCard`) |
| Associations & Communautés | `associations_communautes` | Intégré (`CommunityPackMotherCard`) |

Sous-cats Famille & Célébrations : Mariage, Baptême, Anniversaire, Baby Shower, Communion.

Sous-cats Culture & Tradition : Cérémonie traditionnelle, Festival privé, Soirée culturelle, Rencontre des ressortissants, Journée du patrimoine, Événement coutumier.

Sous-cats Éducation & Jeunesse : Journée culturelle scolaire, Concours, Remise de prix, Forum étudiant, Soutenance, Conférence universitaire, Journée portes ouvertes.

Sous-cats Prestige & Privé : Gala privé, Dîner privé, Soirée VIP, Réception privée, Cocktail privé, Club privé, Rencontre exclusive.

Sous-cats Associations & Communautés : Réunion associative, Assemblée communautaire, Rencontre de quartier, ONG, Coopérative, Réunion de membres, Événement caritatif.

## Prochains ZIP

1. Extraire → inventaire fichiers (images + éventuels overlays/vidéos).
2. Créer `assets/mother-cards/<nouvelle-famille>/…`.
3. Ajouter `<nouvelle-famille>-pack.ts` + brancher `officialMotherCardByLabel`.
4. Ajouter / mettre à jour la famille dans `invora-v1-families.ts`.
5. Brancher via `PackMotherCard` + flux étapes 1/2/6. Si composition ZIP ≠ Famille : nouveau renderer (comme heritage).
6. Si le ZIP contient overlays/motion : les ranger sous chaque sous-cat **sans** les inventer ; brancher seulement si l’archi existante le permet sans redesign.

Si le ZIP n’a que des JPG + metas layout Famille (comme le 1er) : metas + JPG + `OfficialPackMotherCard` suffisent.
