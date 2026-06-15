# HOME VS MOTHER CARD — Phase 8.97A

**Date** : 11 juin 2026  
**Seuil FAIL** : > 70 % identiques

---

## Composants

| Élément | Accueil | Mother Cards | Commun |
|---------|---------|--------------|--------|
| `Screen` | ✅ | ✅ | ✅ |
| `MotherCardPremiumCard` | ✅ (×1 compact) | ✅ (×N) | ✅ |
| `HomeMotherCardOnboarding` | ✅ | ❌ | — |
| `CtaButton` | ✅ | ❌ | — |
| `TextInput` search | ❌ | ✅ | — |
| Filtres chips | ❌ | ✅ | — |
| Tri chips | ❌ | ✅ | — |
| `PremiumEmptyState` | ❌ | ✅ | — |
| Bloc prochaine action | ✅ | ❌ | — |
| Lien Mes MC | ✅ | ❌ | — |

**Composants communs** : ~3 / ~12 blocs UI ≈ **25 %**

---

## Hooks

| Hook | Accueil | Mother Cards |
|------|---------|--------------|
| `useOrganizerEvents` | ✅ | ✅ |
| `useCreateExperience` | ✅ | ✅ |
| `useFocusEffect` refetch | ✅ | ✅ |
| `useAuth` | ✅ | ❌ |
| `pickActiveMotherCard` | ✅ | ❌ |
| `computeMotherCardListSummary` | ✅ | ❌ (dans carte) |
| `filterOrganizerEvents` | ❌ | ✅ |
| `sortOrganizerEvents` | ❌ | ✅ |
| `useState` search/filter/sort | ❌ | ✅ |

**Hooks communs** : 3 / 9 ≈ **33 %**

---

## Actions disponibles

| Action | Accueil | Mother Cards |
|--------|---------|--------------|
| Ouvrir Hub (1 MC) | ✅ CTA | ✅ tap carte |
| Nouvelle MC | ✅ secondaire | ✅ bas liste |
| Mes MC → | ✅ tertiaire | — (déjà sur l'écran) |
| Filtrer / chercher | ❌ | ✅ |
| Voir toutes les MC | ❌ (lien) | ✅ natif |

---

## Estimation similarité globale

| Dimension | Similarité |
|-----------|------------|
| Structure JSX | ~30 % |
| Hooks | ~33 % |
| Mission produit | ~15 % |
| **Moyenne pondérée UI** | **~28 %** |

---

## Verdict

### **PASS** (< 70 %)

Mother Cards **n'est pas** un alias Accueil — c'est une bibliothèque de gestion vs un dashboard 1-MC.
