# MOTHER CARD NAVIGATION — Phase 8.95B

**Date** : 11 juin 2026  
**Objectif** : Mother Card = pilier principal de navigation.

---

## Architecture retenue

```
Accueil · Mother Cards · Accès · Compte
```

| Onglet | Route | Rôle |
|--------|-------|------|
| Accueil | `/(tabs)/accueil` | Point d'entrée — 1 Mother Card active max |
| Mother Cards | `/(tabs)/evenements` | Gestion complète de la bibliothèque |
| Accès | `/(tabs)/wallet` | Passes invités, billets, revenus |
| Compte | `/(tabs)/compte` | Identité INVORA + lien Mother Cards |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `lib/navigation-engine.ts` | `CANONICAL_TABS` — labels Mother Cards / Accès |
| `app/(tabs)/_layout.tsx` | Tabs organisateur |
| `components/BottomNav.tsx` | Barre visible max 4 onglets |

---

## Rôles non-organisateur

| Rôle | Onglets |
|------|---------|
| Participant | Accueil · Wallet · Compte |
| Partenaire | Accueil · Wallet · Compte |
| Scanner | Scanner · Compte |

---

## Verdict Phase 8.95B

**PASS** — Mother Cards visible en permanence pour organisateur.
