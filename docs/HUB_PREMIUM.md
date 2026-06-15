# HUB PREMIUM — Phase 6 Sprint 4

## Audit (avant)

| Module | Problème |
|--------|----------|
| Hub index | Bon (Phase 5) — hero + next action + KPI >0 |
| `invitations.tsx` | `HubDataTable` admin + 6 stats toujours visibles |
| `billets.tsx` | Tableau types + 6 stats |
| `participants.tsx` | Tableau opérationnel froid |
| `badges.tsx` | QR payloads techniques affichés |
| `pass-digitaux.tsx` | 5 stats + table |
| `partenaires.tsx` | Table campagnes + paragraphe jargon |

## Corrections

### `HubActionList.tsx` (nouveau)
Remplace `HubDataTable` dans tous les modules hub opérationnels.

Chaque item affiche :
- **label** + **value**
- **impact** (résumé métier)
- **nextAction** (prochaine action implicite)
- CTA empty avec action guidée

### Modules mis à jour

| Module | Changements |
|--------|-------------|
| invitations | Stats >0 only · `HubActionList` par rôle |
| billets | Stats >0 only · types en cards action |
| participants | Effectifs >0 · « Distribuer » si émis < configurés |
| badges | Suppression QR techniques · CTA studio |
| pass-digitaux | Stats réduites · empty → wallet |
| partenaires | Campagnes en cards · stats >0 |

### Hub index
- `FadeInView` preset `hub-enter` — entrée fluide centre de commandement

## Principe directeur appliqué

Chaque module répond à :
1. **Où suis-je ?** — `HubScreenLayout` + subtitle actionnel
2. **Que puis-je faire ?** — `SmartDistributionPanel` / CTAs / nextAction
3. **Quelle est la prochaine action ?** — champ `nextAction` sur chaque card

## Score Hub Premium

| Métrique | Avant | Après |
|----------|-------|-------|
| Modules avec tableaux admin | 6 | **0** |
| Stats affichées à zéro | ~80% | **0%** |
| Cards sans action | ~60% | **<10%** |
