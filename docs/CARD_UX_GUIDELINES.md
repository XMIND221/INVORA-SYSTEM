# CARD UX GUIDELINES — INVORA Mobile

**Date** : 11 juin 2026  
**Règle** : Une carte = une idée = une action.

---

## Structure obligatoire

1. **Phrase métier** (16–20px) — ce que l'utilisateur doit faire  
2. **Chiffre clé** (1 ligne) — ex. `12 / 50 invitations`  
3. **Barre de progression** — libellé explicite, jamais « Progression » seul  
4. **Un seul CTA** — verbe d'action métier  

---

## Interdit dans une carte

- Grille de 4+ stats  
- Labels 9px MAJUSCULES sans contexte  
- Deux barres de progression différentes  
- CTA concurrents (bouton + puces du même poids)  
- Jargon : Mother Card, Ops, KPI, Par rôle  

---

## Composants

| Composant | Usage |
|-----------|--------|
| `EventMissionProgress` | Barre + libellé + ligne chiffre |
| `HubModuleSummary` | En-tête module (phrase + max 2 stats) |
| `SmartHubPanel` | Hub aperçu — mission |
| `EventJourneyList` | Parcours vertical (Hub) |
| `buildMissionCardContent()` | Textes depuis event + summary |

---

## Libellés progression

| Mode | Libellé barre |
|------|----------------|
| INVITER | Invitations envoyées |
| VENDRE | Billets vendus |

---

## Fichiers de référence

- `lib/card-mission-copy.ts`
- `components/event-hub/EventMissionProgress.tsx`
- `components/event-hub/HubModuleSummary.tsx`
