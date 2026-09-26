# Charte graphique chrome — INVORA Braise

## Source de vérité

| Chemin | Rôle |
|--------|------|
| `apps/mobile/src/mobile-design/` | **Canon** chrome (colors, fonts, spacing, radius, shadows) |
| `apps/mobile/constants/theme.ts` | Réexport unique pour l’UI |
| `apps/mobile/lib/venue-vitrine-theme.ts` | Domaine établissement — **alias Braise**, pas une 2ᵉ marque |

## Typographie chrome

| Rôle | Token | Famille |
|------|-------|---------|
| UI | `fonts.sans*` | Manrope |
| Titres page / hero | `fonts.display*` | Space Grotesk |
| Données / meta | `fonts.mono*` | IBM Plex Mono |

**Interdit chrome :** Instrument Serif, Schibsted Grotesk, Bricolage, hex libres pour titres.

**Playfair (`fonts.serif*`)** : contenu / ADN Mother Cards uniquement — **pas** titres de page chrome.

## Couleurs chrome

- Uniquement `colors.*` (+ `createThemedStyles`)
- Accent principal : braise `#E4703A` · or `#D4AF37`
- Fond app : `colors.bgBase` (nuit `#0B0E13`)

## Headers (2 API max)

| API | Usage |
|-----|--------|
| `InvoraPageHeader` | Pages branded (Accueil, hubs) |
| `ScreenHeader` | Stack nav (retour / actions) |

`AppHeader` / `PageHeader` = wrappers dépréciés vers ces APIs.

## Exceptions ADN (hors chrome)

- Style-kits / Mother Cards / access-identity prestige — palettes et polices de pack autorisées
- Scanner verdict — tokens `scanner*` dédiés

## Établissement

La vitrine publique / édition garde une ambiance sombre mais **reprend** Manrope / Space Grotesk et tokens Braise via `VITRINE` / `vitrineFonts` (alias). Continuité Explorer → fiche lieu.
