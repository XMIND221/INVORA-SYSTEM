# Trust Layer — Phase 8 Sprint 4

## Objectif

Faire paraître l'événement **vivant** — 100 % données réelles.

## Signaux affichés

| Signal | Source |
|--------|--------|
| Dernier scan | `fetchScannerHubSummary` → `lastScanAt`, `lastScanHolder` |
| Dernière invitation | `fetchEventActivityFeed` → kind `invitation` |
| Dernière vente | Activity feed → kind `sale` |
| Dernière mise à jour | `events.updated_at` via activity feed |
| Dernière distribution | Inviter sent + activity invitation |
| Publication | Activity feed → kind `publication` |

## Implémentation

- `lib/trust-layer.ts` — `buildTrustSignals()`
- `components/experience-hub/TrustActivityStrip.tsx`
- `services/experience-activity.service.ts` — événement `Mise à jour`

## Fix confiance B2

**Avant :** `experience-partner.service.ts` — `clicks: 0` hardcodé (organisateur).

**Après :** clicks retirés côté organisateur (donnée partenaire uniquement via `get_partner_dashboard`). Aucune simulation.

## Interdictions

- Données fictives
- KPIs à zéro mis en avant
- Compteurs inventés

## Critère de sortie

Confiance ≥ 9.5/10 — signaux réels ou silence (pas de faux zéro).
