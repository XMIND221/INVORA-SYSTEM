# NAVIGATION SEPARATION — Phase 8.97A

**Date** : 11 juin 2026  
**Test** : Accueil → Mother Cards → Accueil

---

## Parcours technique

```
/(tabs)/accueil
  → tap onglet Mother Cards
/(tabs)/evenements/index   ← route différente
  → tap Accueil
/(tabs)/accueil
```

Aucun `router.replace` ni redirect intermédiaire.

---

## Différences perçues

| Signal | Accueil | Mother Cards |
|--------|---------|--------------|
| Titre Screen | (eyebrow only) | `Mes Mother Cards` |
| Eyebrow | Tableau de bord | Centre produit · événements |
| Contenu | 1 MC + action | Liste + filtres |
| Scroll | Non | Oui (si > 2 MC) |
| Onglet actif | Accueil | Mother Cards |

---

## Question audit

> L'utilisateur perçoit-il deux espaces différents ou le même écran ?

**Réponse** : **Deux espaces différents.**

- Accueil = « où en suis-je maintenant ? »
- Mother Cards = « où sont tous mes événements ? »

---

## Verdict

### **PASS**

Navigation séparée · routes séparées · contenus non interchangeables.
