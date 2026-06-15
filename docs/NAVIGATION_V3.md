# NAVIGATION V3 — Phase 8.96

**Date** : 11 juin 2026  
**Objectif** : Mother Card = pilier principal · zéro confusion Wallet/Accès.

---

## Architecture produit

```
Accueil · Mother Cards · Accès · Compte
```

| Onglet | Rôle produit | Route |
|--------|--------------|-------|
| **Accueil** | Point d'entrée — 1 Mother Card active | `/(tabs)/accueil` |
| **Mother Cards** | Gestion de tous les événements | `/(tabs)/evenements` |
| **Accès** | Ce que l'utilisateur possède (passes) | `/(tabs)/wallet` |
| **Compte** | Identité INVORA | `/(tabs)/compte` |

---

## Règles

- **Accueil** ≠ liste — une MC active + prochaine action
- **Mother Cards** ≠ Accès — événements vs possessions
- **Accès** ≠ Hub — consommation vs pilotage organisateur
- Route technique `wallet` · label UI **Accès** partout

---

## Rôles

| Rôle | Onglets |
|------|---------|
| Organisateur / Admin | Accueil · Mother Cards · Accès · Compte |
| Participant / Partenaire | Accueil · Accès · Compte |
| Scanner | Scanner · Compte |

---

## Fichiers

- `lib/navigation-engine.ts` — `CANONICAL_TABS`
- `app/(tabs)/_layout.tsx` — tabs Expo
- `components/BottomNav.tsx` — barre flottante

---

## Verdict Phase 8.96

**PASS**
