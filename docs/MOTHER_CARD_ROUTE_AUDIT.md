# MOTHER CARD ROUTE AUDIT — Phase 8.97A

**Date** : 11 juin 2026  
**Méthode** : Inspection statique Expo Router + BottomNav

---

## Tableau

| Navigation Item | Route | Screen | Verdict |
|-----------------|-------|--------|---------|
| Accueil | `/(tabs)/accueil` | `app/(tabs)/accueil.tsx` → `AccueilScreen` | **PASS** |
| **Mother Cards** | `/(tabs)/evenements` → `/(tabs)/evenements/index` | `app/(tabs)/evenements/index.tsx` → `ExperiencesListScreen` | **PASS** |
| Accès | `/(tabs)/wallet` → `/(tabs)/wallet/index` | `app/(tabs)/wallet/index.tsx` | **PASS** |
| Compte | `/(tabs)/compte` | `app/(tabs)/compte/index.tsx` | **PASS** |

---

## Mother Cards — détail route

| Élément | Valeur |
|---------|--------|
| Tab Expo name | `evenements` |
| Label UI | `Mother Cards` (`navigation-engine.ts`, `_layout.tsx`) |
| Route index | `/(tabs)/evenements/index` |
| Stack layout | `app/(tabs)/evenements/_layout.tsx` |
| Redirect vers Accueil | **Aucun** |
| Alias Accueil | **Aucun** |

---

## Navigation tab bar

`BottomNav.tsx` ligne 84–85 :

```typescript
navigation.navigate(route.name, { screen: 'index' } as never);
```

→ Ouvre le stack `evenements/index`, **pas** `accueil`.

---

## Note nomenclature

Le dossier s'appelle `evenements` (legacy) et non `mother-cards`.  
**Impact produit** : aucun — route et écran sont distincts de l'Accueil.

---

## Verdict audit route Mother Cards

### **PASS**

Route dédiée · écran dédié · aucune redirection vers Accueil.
