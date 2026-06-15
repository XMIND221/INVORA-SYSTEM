# MOTHER CARD LIST AUDIT — Phase 8.97A

**Date** : 11 juin 2026  
**Écran** : `app/(tabs)/evenements/index.tsx`

---

## Checklist fonctionnelle

| Capacité | Accueil | Mother Cards | Verdict |
|----------|---------|--------------|---------|
| Toutes les MC | ❌ (1 active) | ✅ `filtered.map()` | **PASS** |
| Filtre Actives | ❌ | ✅ | **PASS** |
| Filtre Brouillons | ❌ | ✅ | **PASS** |
| Filtre Terminées | ❌ | ✅ | **PASS** |
| Filtre Archivées | ❌ | ✅ | **PASS** |
| Filtre Toutes | ❌ | ✅ | **PASS** |
| Recherche | ❌ | ✅ `TextInput` | **PASS** |
| Tri | ❌ | ✅ 4 modes | **PASS** |
| Pagination | ❌ | ❌ (scroll natif) | **PARTIAL** |
| Compteur | ❌ | ✅ « N Mother Cards » | **PASS** |
| Empty state filtre | ❌ | ✅ | **PASS** |
| CTA Nouvelle MC | secondaire | secondaire (bas) | **PASS** |

---

## Pagination

Pas de `FlatList` paginée — `Screen scroll={filtered.length > 2}` charge toute la liste filtrée.

**Acceptable** pour le volume actuel (< 100 MC typique).  
Verdict pagination : **PARTIAL** (non bloquant).

---

## Accueil — rappel

Accueil affiche **uniquement** `pickActiveMotherCard(events)` — jamais la liste complète.

---

## Verdict liste Mother Cards

### **PASS**

Bibliothèque complète · filtres · recherche · tri — mission « 100 % des événements ici » respectée.
