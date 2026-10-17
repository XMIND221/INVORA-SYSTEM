# INVORA Glass — Affiches sociales d’événement (pack Cursor)

L’organisateur publie son événement → l’app génère une affiche « verre » prête à partager sur WhatsApp, Instagram, TikTok, Facebook, LinkedIn. 53 types, 8 familles, 4 moments, 3 formats.

## Contenu
- `cartes-glass.json` — familles (verre, teinte, accent, typo, alignement, photos), types, verres Nuit/Perle, moments.
- `images/types/photo-NN.jpg` — 14 photos d’événement recadrées (sans logo ni texte). Chaque type a sa photo par défaut (`types[].photo` dans le JSON). Dans l’app, la photo de l’organisateur la remplace.
- `images/cover-*` — 8 photos de catégorie (repli si un type n’a pas de photo).
- `brand/` — sceau et wordmark INVORA, blanc et encre.
- `code/` — référence React Native : `glass-poster.tsx`, `share-poster.ts`, `assets-map.ts`. Mode d'emploi : `INTEGRATION.md`.
- `apercus/53-types/` — la story « Annonce » de chacun des 53 types, rangée par famille.
- `apercus/` (racine) — post et aperçu de lien par famille, et la story Mariage aux 4 moments. Cibles visuelles, pas des assets à afficher.

## Formats
| Format | Taille | Usage |
|---|---|---|
| story | 1080×1920 | Statut WhatsApp, Stories Instagram/Facebook, TikTok |
| post | 1080×1350 | Fil Instagram, Facebook, LinkedIn |
| lien | 1200×630 | `og:image` de la page publique `invora.app/e/<slug>` |

## Calques (story — post et lien suivent la même logique, cotes dans les aperçus)
1. **Base** : `glass.<verre>.base`.
2. **Ambiance** : photo du type en plein cadre, débordant de 120 px, `blur(64px) saturate(1.25)`, opacité 0.95. (post 56 px, lien 48 px.)
3. **Voile** : `glass.<verre>.wash`.
4. **Lueur** : radial-gradient ellipse 85%×55% à (50%, 24%), `teinte` à 0.55 (Nuit) ou 0.70 (Perle) → transparent à 72 %.
5. **Plaque de verre** : inset 72/110/72/158 px, rayon 64, fond `glass.glass`, bordure 1.5 px `glass.gbd`, ombre `glass.gsh`, padding 46.
   - Sceau gravé : `glass.etch` 920×920, ancré à droite −190 / bas −150, opacité `glass.etchOp`.
   - Reflet : `linear-gradient(115deg, transparent 28%, rgba(255,255,255,.10) 40%, transparent 52%)`.
6. **Contenu de la plaque**, de haut en bas :
   - Ligne haute : sceau 34 px + label du type (Geist Mono 20, interlettrage .26em, `accent`) ; à droite pastille date `JJ.MM.AAAA` (fond `chip`, bordure `chipBd`).
   - Fenêtre photo (flex 1, min 480) rayon 44, image en cover avec `scale(1.1)` origine 50% 85%, ombre `0 30 70 rgba(0,0,0,.28)`, liseré intérieur 1.5 px blanc .35, reflet 120deg.
   - Pastille moment : disque 226 px, blanc .90 (+ `backdrop-filter: blur(18px)` si dispo), en bas à droite à 30 px, texte `badgeInk`. Gros texte = taille × `badgeScale` du moment (Geist 800, ou Cormorant italique pour « Merci »). Petit texte Geist Mono 16.
   - Bloc titre (marge 48) : kicker du moment (Geist Mono 22, .3em, `accent`, filet 56 px) → titre (typo de la famille) → organisateur (Geist 28, `sub`).
   - Trois pastilles DATE / HEURE / LIEU (grille 1 / 0.62 / 1.45, rayon 28).
   - Ligne CTA du moment + lien `invora.app/e/<slug>` (Geist Mono 21, `accent`).
7. **Signature** (option) : « VIA » + wordmark 110 px, centrée à 62 px du bas, sous la plaque.

## Taille du titre
Selon la longueur L du titre : serif 128 / 110 / 96 / 84 ; sans 100 / 88 / 76 / 68 (seuils 16, 24, 32 caractères). Familles en majuscules × 0.8. Post × 0.76, lien × 0.5.

## Règles
- Le verre est **simulé** : le fond est déjà flouté, la plaque est un dégradé translucide. Ne pas dépendre de `backdrop-filter` (absent des rendus image).
- Verre auto par famille ; l’organisateur peut forcer Nuit ou Perle.
- Date en français : « Sam. 14 nov. ». Badge annonce = jour + mois abrégé en majuscules sans point.
- Rien d’autre sur l’affiche : pas de QR, pas de prix, pas de mode d’accès.

## Génération dans l’app (au choix de Cursor)
- Mobile : composant React Native rendu hors écran + `react-native-view-shot` → PNG → partage natif.
- Serveur : même mise en page en Satori / `@vercel/og` pour `og:image` et partages.
Exporter en PNG aux tailles exactes ci-dessus.
