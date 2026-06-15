# Empty State System — Phase 8 Sprint 5

## Objectif

Aucun écran vide froid.

## Structure obligatoire

Chaque état vide contient :

1. **Illustration** — icône Ionicons premium ou skeleton
2. **Explication** — une phrase claire
3. **Action unique** — un seul CTA

## Composants

| Composant | Usage |
|-----------|-------|
| `PremiumEmptyState` | Wallet, liste Mother Cards, modules hub |
| `GuidedEmptyState` | Sous-sections avec action secondaire |
| `EmptyState` | Erreurs navigation |

## Presets

`lib/empty-state-presets.ts` — wallet, identity, participants, billets, invitations, partenaires, motherCard.

Chaque preset inclut `nextAction` (guidage micro-copy).

## Interdictions

- « 0 données »
- « 0 résultat » sans action
- Écran blanc

## Extension Phase 8

Hub modules utilisent `emptyPreset` sur `HubActionList` — jamais liste vide sans message.

## Critère de sortie

Aucun écran froid sur parcours organisateur, guest, wallet.
