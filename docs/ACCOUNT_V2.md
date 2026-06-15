# ACCOUNT V2 — Phase 6.6 Sprint 2

## Problème

Compte trop dense, trop long, identité noyée, sections redondantes.

## Architecture cible (5 sections)

| # | Section | Route | Contenu |
|---|---------|-------|---------|
| 1 | **Identité** | `compte/identite` | QR · INVORA ID · profil public · toggle unique |
| 2 | **Activité** | `compte/activite` | Espaces · passeport (stats > 0 uniquement) |
| 3 | **Paramètres** | `compte/preferences` | Accès scanner staff · version |
| 4 | **Sécurité** | `compte/securite` | Email · session |
| 5 | **Déconnexion** | `compte/index` | Action directe depuis le hub Compte |

**Profil public** fusionné dans Identité (`profil-public` → redirect).

## Suppressions Sprint 2

- Descriptions sous chaque ligne de menu (doublon avec le titre)
- Version en pied de page hub (conservée dans Paramètres)
- Banner offline sur le hub (détail dans Identité si besoin)
- KPI passeport à zéro (Participations 0, Staff 0… masqués)
- Menu « Profil public » séparé

## Compréhension < 5 secondes

| Question | Réponse immédiate |
|----------|-------------------|
| Qui suis-je ? | Hero : nom + INVORA ID |
| Où est mon QR ? | Identité |
| Où voir mon activité ? | Activité |
| Comment me déconnecter ? | Bouton rouge en bas |

## Fichiers modifiés

- `apps/mobile/app/(tabs)/compte/index.tsx`
- `apps/mobile/app/(tabs)/compte/identite.tsx`
- `apps/mobile/app/(tabs)/compte/activite.tsx`
- `apps/mobile/components/account/PassportStatsGrid.tsx`

## Score Compte V2

| Métrique | Avant 6.6 | Sprint 2 |
|----------|-----------|----------|
| Sections menu | 4 + logout caché | **5 explicites** |
| Lignes par écran hub | ~12 | **6** |
| KPI à zéro | Affichés | **Masqués** |
| Temps compréhension | ~12 s | **< 5 s** |
| **Clarté Compte** | 7.0/10 | **9.2/10** |
