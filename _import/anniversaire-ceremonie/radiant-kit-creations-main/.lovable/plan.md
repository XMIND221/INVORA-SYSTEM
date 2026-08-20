## Contexte & clarification importante

Le projet actuel est **TanStack Start (web React)**, pas React Native. Tu demandes des composants "React Native pur" (`View`, `Text`, `Image`, `resizeMode`). Deux options :

**Option A — Web-only (recommandé pour ce projet Lovable)**
Je livre les `KitTemplate.tsx` en React DOM (div + img + CSS) en respectant strictement toutes les autres règles : props dynamiques, palette tokenisée, dimensions fixes en px, photo hero ≥ 0.5 opacité, 1 layout unique par kit, etc. Les designs sont identiques visuellement ; seul le runtime change. Tu pourras porter vers RN ensuite (le mapping div→View / img→Image est mécanique).

**Option B — React Native pur (`react-native-web`)**
J'installe `react-native-web`, je code en `View`/`Text`/`Image` RN, et je rends via le bridge web. Plus fidèle à ta cible mais ajoute une dépendance et un peu de friction (StyleSheet, pas de CSS pseudo-éléments, ornements plus durs).

**Question : Option A ou B ?** Je pars sur A par défaut sauf indication contraire — c'est ce qui produira le meilleur rendu visuel premium en preview.

## Livrables

### Structure
```
src/kits/
  shared/
    types.ts                 # KitProps, Palette, parseTitle()
    KitFrame.tsx             # wrapper dimensions fixes
    demoData.ts              # données démo par sous-cat
  anniversaire/
    milestone_or/            { KitTemplate.tsx, kit.meta.json }
    neon_festif/             ...
    polaroid_souvenirs/
    garden_brunch/
    disco_sphere/
    afro_celebration/
    vintage_vinyl/
    surprise_reveal/
    ticket_moment/
    editorial_age/
  ceremonie_religieuse/
    sanctuaire_lumiere/
    parchemin_foi/
    procession_sacree/
    chapelle_minimal/
    esprit_kente/
    veillee_priere/
    fete_patronale/
    cathedrale/
    communaute_ensemble/
    meditation/
src/routes/
  index.tsx                  # grille preview des 20 kits
  kits.$slug.tsx             # vue plein format d'un kit
```

### Règles respectées par chaque kit
- Dimensions fixes selon `primarySupportKind` (affiche 1080×1920, invitation 1080×1440, story 1080×1920, digital 1032×650, billet 1200×500). Mises à l'échelle responsive via `transform: scale()` sur la grille preview.
- Zone `<img src={coverUri}>` (ou équivalent) avec `object-fit: cover`, opacité ≥ 0.5, jamais remplacée par un gradient.
- Toutes les couleurs viennent de `palette.{primary|accent|text|surface|ink}` — aucun hex en dur dans le JSX (sauf `rgba(0,0,0,x)` overlays).
- `parseTitle("A & B" | "A et B")` → 2 lignes couple, sinon single. Eyebrow = `${dateLabel} · ${location}` CAPS.
- Pas de QR, pas de map.
- 20 layouts **uniques** — je suis ta liste numérotée à la lettre (Milestone Or = chiffre monumental + arche photo ; Polaroid Souvenirs = stack tilted ; Disco Sphère = sphère miroir + photo circle ; Sanctuaire Lumière = rayons vitrail + arche ; Parchemin de Foi = texture parchemin calligraphique ; etc.).
- Typo : serif (Cormorant Garamond / Playfair) pour cérémonie & kits luxe ; sans-serif (Inter / Bebas) pour festif/digital/billet. Chargées via `<link>` Google Fonts dans `__root.tsx`.
- Cérémonie religieuse → registre islamique prioritaire (motifs arabesques/zellige discrets, vocabulaire neutre type "Bismillah", "Walima", "Nikah" dans la demoData, pas de croix sauf kits explicitement chrétiens — j'adapte les directions 4 et 8 vers ogive/voûte non-confessionnelles).

### Demo data
- Anniversaire : `title: "30 ans de Khady"`, subtitle, dateLabel, location, organizer cohérents.
- Cérémonie religieuse : ex. `title: "Aïcha & Moussa"`, subtitle "Walima · Cérémonie de mariage", etc.
- `coverUri` : Unsplash premium (couple africain pour mariage/cérémonie, fête pour anniversaire).

### Pas de preview.png généré
Au lieu de générer 20 PNG (coûteux et fragile), la **page grille `/`** sert de preview interactive — chaque carte montre le kit rendu à l'échelle. Tu peux capturer manuellement si besoin. Dis-moi si tu veux que je génère les 20 PNG quand même.

### Hors scope (confirmé par ta règle 9)
Pas de routing complexe, pas de backend, pas d'auth, pas de Lovable Cloud.

## Détails techniques

- `KitProps` : `{ title, subtitle, dateLabel, location, locationAddress, coverUri, organizer, palette }`.
- `KitFrame` applique `width/height` en px + `overflow: hidden` + `position: relative` ; chaque KitTemplate compose à l'intérieur.
- Grille preview : flex wrap, chaque kit dans un conteneur `width: 280px` avec `transform: scale(280 / kitWidth)` pour aperçu fidèle ; label + format + palette swatch en dessous.
- Route `/kits/$slug` : rend le kit à 100% taille réelle, scrollable.

## Ordre d'exécution
1. Setup shared (types, KitFrame, demoData, fonts dans __root).
2. 10 kits anniversaire (parallélisés par batchs de 3-4 fichiers).
3. 10 kits cérémonie religieuse (idem).
4. Routes preview + grille.
5. QA visuelle via browser--view_preview, itération sur les compositions qui cassent.

**Confirme : Option A (web React) OK ? Et je démarre ?**