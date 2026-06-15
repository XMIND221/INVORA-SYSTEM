# HOME REFOCUS — Phase 8.95B

**Date** : 11 juin 2026  
**Principe** : L'accueil n'est plus une liste.

---

## Cas 0 Mother Card

```
Bonjour, [Prénom]
Bienvenue sur INVORA
[Mock Mother Card]
Créer ma première Mother Card   ← CTA principal
```

---

## Cas 1+ Mother Cards

```
Bonjour, [Prénom]
Mother Card active
[MotherCardPremiumCard — une seule]
Ouvrir le Hub                    ← CTA principal
Créer une nouvelle Mother Card   ← CTA secondaire (lien)
```

---

## Supprimé de l'accueil

| Élément | Raison |
|---------|--------|
| Recherche | Déplacé → onglet Mother Cards |
| Filtres | Déplacé → onglet Mother Cards |
| Liste complète | Déplacé → onglet Mother Cards |
| Mother Card principale + récente | Duplication |
| « Voir toutes » | Déplacé → onglet Mother Cards |

---

## Fichier

`app/(tabs)/accueil.tsx` — max 1 hero · 1 CTA principal · 1 CTA secondaire.

---

## Verdict Phase 8.95B

**PASS** — Accueil ultra simple, zéro liste.
