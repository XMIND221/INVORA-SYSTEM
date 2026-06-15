# EMPTY STATES — Phase 5

**Date :** 2025-06-10

---

## Règle

Interdit :
- KPIs à zéro affichés seuls
- Cartes vides
- Grilles vides sans message
- Tableaux vides sans action

---

## Composant canon

**`GuidedEmptyState`** — `components/states/GuidedEmptyState.tsx`

- Icône
- Titre
- Description orientée action
- CTA principal + secondaire optionnel

---

## Surfaces mises à jour

| Surface | État vide | Action guidée |
|---------|-----------|---------------|
| Accueil (0 events) | Onboarding Mother Card | Créer |
| Expériences liste | GuidedEmptyState | Créer Mother Card |
| Wallet (0 accès) | GuidedEmptyState | Code / QR |
| Wallet organisateur | GuidedEmptyState | Participer |
| Hub index KPI | **Masqués si 0** | — |
| Hub recherche wallet | GuidedEmptyState | Réinitialiser |

---

## Pattern hub KPI

```tsx
{hub.inviter && hub.inviter.sent > 0 ? <HubStatPair ... /> : null}
```

Afficher uniquement les métriques **> 0**.

---

## À étendre (P2)

- Hub modules tables → GuidedEmptyState par module
- Dashboard organisateur
