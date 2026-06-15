# NEXT BEST ACTION — Phase 8.95

**Date** : 11 juin 2026  
**Principe** : Une seule action principale — le Hub choisit automatiquement.

---

## Matrice de décision

| Phase | Condition | Action |
|-------|-----------|--------|
| Brouillon | — | Publier la Mother Card |
| Préparation | Checklist incomplète | Première étape pending (accès, équipe, distribuer…) |
| Préparation | Checklist complète | Suivre les accès / Voir les ventes |
| Jour J | 0 scan | Commencer contrôle accès → Scanner tab |
| Jour J | Refus > 0 | Voir les accès refusés → Statistiques |
| Jour J | Entrées actives | Suivre les entrées → Participants |
| Après événement | — | Voir le bilan → Statistiques |

---

## Implémentation

```typescript
// lib/event-hub-os.ts
export type NextBestAction = {
  label: string;
  route: string;
  kind: 'hub_module' | 'tab_scanner' | 'create_publish';
};
```

- **hub_module** : route relative Hub `/(tabs)/evenements/[id]/[route]`
- **tab_scanner** : `/(tabs)/scanner` (contrôle terrain)
- **create_publish** : flux publication Mother Card

Le Command Center expose **un seul** `CtaButton` avec ce label.

---

## Exemples couverts

| Exemple mission | Couvert |
|-----------------|---------|
| Ajouter équipe | ✅ checklist → route `equipe` |
| Créer accès | ✅ route `invitations` / `billets` |
| Distribuer invitations | ✅ checklist `invite` |
| Tester scanner | ✅ route `scanner-share` |
| Activer billets | ✅ universe vendre |
| Commencer contrôle accès | ✅ Jour J → scanner tab |
| Terminer événement | ✅ post_event → bilan |

---

## Verdict Phase 8.95

**PASS** — NBA unique, automatique, sans choix paralysant.
