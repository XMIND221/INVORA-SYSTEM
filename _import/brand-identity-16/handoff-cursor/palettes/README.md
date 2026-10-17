# INVORA — Pack palettes (pour Cursor)

**Source unique de vérité des couleurs INVORA.** Ne pas recopier les valeurs à la main dans les écrans : importer `palettes.ts`.

## Fichiers
| Fichier | Usage |
|---|---|
| `palettes.ts` | À copier dans `apps/mobile/design/palettes.ts`. Export `INVORA_PALETTE` (as const) + types `InvoraThemeId`, `InvoraFamilyId`, `InvoraAccessId` + `getTheme(id)`. |
| `palettes.json` | Même contenu, pour le web / back-office / scripts. |
| `palettes.css` | Variables CSS (`--invora-*`, et `[data-invora-theme="…"]` → `--t-*`) pour le web. |
| `apercu-themes.png` | Référence visuelle des 10 thèmes signature. |
| `apercu-systeme.png` | Référence marque, matériaux, 20 types d'accès, chroma app, états du scan. |

## Contenu de `INVORA_PALETTE`
- `brand` — night `#0B0E13`, softWhite `#F2F3F7`, ink `#14161C`, violet `#C9A0E8`, violetSoft `#B388FF`.
- `materials` — white, black, card (ember), gold, platinum, copper, violet.
- `metals` — dégradés or (liseré, titre, pastille).
- `access` — 20 types d'accès (invite … autorite). Couleur à plat, une par rôle.
- `scanStates` — accepted, refused, used, expired, blocked, pending.
- `appChroma` — séquence 7 couleurs (transition lente, jamais clignotante).
- `glassBases` — `nuit` et `perle` : fond, voile photo, verre, bordure, ombres, textes, puces.
- `families` — 8 familles d'événements : nom, verre par défaut, teinte, accent texte, texte pastille, annonce.
- `themes` — 10 thèmes signature (aurore, prisme, or, nacre, lagon, braise, velours, emeraude, ivoire, teranga).

## Structure d'un thème
```ts
{
  id, name, mode: 'dark' | 'light',
  base,                 // couleur de fond plein écran
  aura: Gradient[],     // calques empilés au-dessus de base (radial ou linear)
  glassFill: Gradient,  // remplissage de la plaque de verre
  rim: Gradient,        // liseré 1.5 px autour de la plaque
  titleFill: Gradient,  // dégradé du titre (texte métallique)
  text, accent,         // encre principale, accent (kicker, liens)
  chip: { fill, border },        // cases Date / Heure / Lieu
  dateDisc: { fill, text },      // pastille du jour
  halo,                 // ombre colorée sous la plaque
  swatch                // CSS du rond de sélection dans le sélecteur de thème
}
```
Chaque `Gradient` est structuré **et** garde sa chaîne CSS d'origine :
```ts
{ type: 'linear', angle: 135, stops: [{ color: '#FFC3A0', at: 0 }, …], css: 'linear-gradient(…)' }
{ type: 'radial', shape: 'ellipse', rx: 75, ry: 45, cx: 16, cy: 10, stops: […], css: '…' } // % de la surface
```
Angles = convention CSS (0° = vers le haut, 90° = vers la droite).

## Rendu React Native (Expo)
- **Linéaires** → `expo-linear-gradient`. Conversion angle CSS → `start/end` :
  ```ts
  const toPoints = (deg: number) => { const r = (deg * Math.PI) / 180; const x = Math.sin(r) / 2, y = -Math.cos(r) / 2; return { start: { x: 0.5 - x, y: 0.5 - y }, end: { x: 0.5 + x, y: 0.5 + y } }; };
  // locations = stops.map(s => s.at / 100), colors = stops.map(s => s.color)
  ```
- **Auras radiales** → `react-native-svg` : un `<Svg>` absolu plein écran, un `<RadialGradient>` par calque (`cx/cy` en %, `rx/ry` en %), stop final transparent à 70 %. Empiler dans l'ordre du tableau, au-dessus de `base`.
- **Liseré `rim`** → `LinearGradient` avec `borderRadius` R, puis enfant `View` inset 1.5 px avec `borderRadius` R-1.5 et le `glassFill` (ou `MaskedView` si le verre est translucide).
- **Titre `titleFill`** → `@react-native-masked-view/masked-view` : le `Text` comme masque, `LinearGradient` dessous.
- **Halo** → `shadowColor: halo`, `shadowRadius` 40-60, `elevation` équivalente sur Android.
- **Web** → utiliser directement les chaînes `css` ou `palettes.css`.

## Règles
1. Un thème signature remplace entièrement les couleurs d'une carte ; `auto` = couleurs de la famille (`families[id]`) sur la base `glassBases[family.defaultGlass]`.
2. Les couleurs d'accès sont **à plat** (pas de filtre global). VIP or, VVIP platine, sponsor cuivre, partenaire violet.
3. Texte de paragraphe : toujours `text` ou `glassBases.*.text`, jamais `accent` sur du texte long.
4. Ne pas modifier le symbole ni le wordmark : seules les couleurs changent.
5. Pas de nouvelle couleur hors de ce fichier.
