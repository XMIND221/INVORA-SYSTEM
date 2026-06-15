# CANONICAL NAVIGATION CHECK — Phase 8.97A

**Date** : 11 juin 2026

---

## Cible vs existant

| Onglet | Mission cible | Existant | Alignement |
|--------|---------------|----------|------------|
| **Accueil** | Dashboard | 1 MC active · prochaine action · Hub | ✅ **PASS** |
| **Mother Cards** | Gestion événements | Liste · filtres · tri · Hub par carte | ✅ **PASS** |
| **Accès** | Invitations, billets, pass | `wallet/index` label Accès | ✅ **PASS** |
| **Compte** | Identité INVORA | Menu identité + lien MC | ✅ **PASS** |

---

## Navigation barre

```
Accueil · Mother Cards · Accès · Compte
```

Source : `CANONICAL_TABS` + `useResolvedNavigation()`  
Injection dynamique MC si events ou permissions.

---

## Écarts nomenclature

| Cible théorique | Existant | Impact |
|-----------------|----------|--------|
| `/(tabs)/mother-cards` | `/(tabs)/evenements` | Cosmétique code only |
| Label Mother Cards | ✅ | Aucun |

---

## Verdict

### **PASS**

Structure canonique respectée — seul le nom de dossier `evenements` est legacy.
