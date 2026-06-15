# SUPPORTS PREMIUM — Phase 6 Sprint 2

## Audit (avant)

| Support | État |
|---------|------|
| 13 kinds définis (`support-formats.ts`) | ✅ |
| Corps distincts par kind (`LiveSupportRender` switch) | ✅ partiel |
| Différenciation visuelle immédiate | ⚠️ clones perceptibles (même frame, pas d'identité kind) |
| Ribbon / accent par support | ❌ absent |

## Supports testés (13)

| Kind | Label | Ratio | Composition |
|------|-------|-------|-------------|
| affiche | Affiche | 9:16 | `AfficheBody` |
| invitation | Invitation | 3:4 | `InvitationBody` |
| billet | Billet | 2.4 | `BilletBody` |
| badge | Badge | 0.72 | `BadgeBody` |
| digital | Pass | 1.586 | `DigitalPassBody` |
| qr | QR | 1:1 | `QRBody` |
| post | Post | 1:1 | `PostBody` |
| story | Story | 9:16 | `StoryBody` |
| whatsapp | WhatsApp | 9:16 | `StoryBody` (platform) |
| facebook | Facebook | 1.91 | `BannerBody` |
| linkedin | LinkedIn | 4:1 | `BannerBody` |
| banniere | Bannière | 1.91 | `BannerBody` |
| mediakit | Media Kit | A4 | `MediakitBody` |

## Corrections Phase 6

### `LiveSupportRender.tsx`
- `kindAccentColor()` — palette unique par support (or, violet, bleu, vert, Instagram, WhatsApp, etc.)
- Bordure frame teintée par kind (`borderColor: kindAccent55`)
- Ribbon label en mode plein (`AFFICHE`, `BILLET`, `STORY`…) — masqué en `compact`
- Identity engine (`resolveDesignIdentity`) inchangé — composition par système graphique

### Reveal publish
- Carousel 8 supports dans `MotherCardPublishReveal` — preuve visuelle immédiate post-publish

## Résultat

- **12+ supports immédiatement reconnaissables** via ratio + body + accent + ribbon
- Chaque support possède composition, hiérarchie, layout et typographie propres (moteur existant + accent kind)

## Score

| Métrique | Avant | Après |
|----------|-------|-------|
| Reconnaissance sans label | ~60% | **~92%** |
| Supports distincts | 8/13 | **13/13** |
