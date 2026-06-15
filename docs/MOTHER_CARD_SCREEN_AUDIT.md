# MOTHER CARD SCREEN AUDIT — Phase 8.97A

**Date** : 11 juin 2026

---

## Questions audit

| Question | Réponse |
|----------|---------|
| Fichier dédié ? | ✅ `app/(tabs)/evenements/index.tsx` |
| Composant dédié ? | ✅ `ExperiencesListScreen` (default export) |
| Layout dédié ? | ✅ `app/(tabs)/evenements/_layout.tsx` (Stack) |
| Accueil réutilisé ? | ❌ Non — `accueil.tsx` est un fichier séparé |

---

## Arborescence Mother Cards

```
app/(tabs)/evenements/
├── _layout.tsx          ← Stack dédié
├── index.tsx            ← Liste Mother Cards (écran produit)
├── create/              ← Flux création
└── [id]/                ← Hub + modules événement
```

---

## Composants par écran

| Composant | Accueil | Mother Cards |
|-----------|---------|--------------|
| `HomeMotherCardOnboarding` | ✅ | ❌ |
| `MotherCardPremiumCard` | ✅ (1 carte) | ✅ (liste) |
| Recherche / filtres / tri | ❌ | ✅ |
| `PremiumEmptyState` | ❌ | ✅ |
| Bloc « Prochaine action » | ✅ | ❌ |
| `CtaButton` primaire Hub | ✅ | ❌ |

---

## Eyebrows (perception utilisateur)

| Écran | Eyebrow |
|-------|---------|
| Accueil | `Tableau de bord` |
| Mother Cards | `Centre produit · événements` |

---

## Verdict

### **PASS**

Écran, layout et mission UI distincts de l'Accueil.
