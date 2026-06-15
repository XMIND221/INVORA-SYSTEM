# NAVIGATION REFOCUS — Phase 8.9

**Date** : 11 juin 2026  
**Objectif** : Mother Card visible immédiatement · événement > outils.

---

## Onglets organisateur (avant → après)

| Tab | Label 8.8 | Label 8.9 | Priorité |
|-----|-------------|-----------|----------|
| Accueil | Accueil | Accueil | 1 — événement actif |
| evenements | Expériences | **Mother Cards** | 2 — liste MC |
| wallet | Wallet | **Accès** | 3 — conséquence événement |
| compte | Compte | Compte | 4 — identité |

---

## Onglets masqués (inchangé)

| Tab | Rôle |
|-----|------|
| scanner | Mission terrain · depuis Hub Jour J |
| finance | Revenus · depuis Hub / Wallet MC |

Scanner et Finance ne dominent plus la barre principale.

---

## Fichiers modifiés

- `lib/navigation-engine.ts` — `CANONICAL_TABS`
- `app/(tabs)/_layout.tsx` — titres tabs

---

## Hiérarchie perçue

```
Mother Card (Accueil / MC / Hub)
    ↓
Accès invité (Wallet)
    ↓
Identité (Compte)
```

---

## Verdict Phase 8.9

**PASS** — Navigation recentrée événement · libellés explicites Mother Card / Accès.
