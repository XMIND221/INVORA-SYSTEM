# HOME MINIMAL — Phase 8.96

**Date** : 11 juin 2026  
**Principe** : 1 écran · 1 scroll léger · zéro liste.

---

## Cas 0 Mother Card

```
Bonjour, [Prénom]
Bienvenue sur INVORA
[Mock Mother Card]
Créer ma première Mother Card
```

---

## Cas 1+ Mother Cards

```
Bonjour, [Prénom]
Mother Card active          ← label section
[MotherCardPremiumCard compact]
Prochaine action            ← bloc explicite
[label action]
Ouvrir le Hub               ← CTA principal
Créer une Mother Card       ← CTA secondaire
Mes N Mother Cards →        ← si N > 1
```

---

## Interdit sur Accueil

- Recherche · Filtres · Liste · Duplication MC

---

## Réponses aux questions utilisateur

| Question | Réponse UI |
|----------|------------|
| Où sont mes autres MC ? | Lien « Mes N Mother Cards → » |
| Que faire maintenant ? | Bloc Prochaine action |
| Comment ouvrir le Hub ? | CTA Ouvrir le Hub |

---

## Fichier

`app/(tabs)/accueil.tsx`

---

## Verdict Phase 8.96

**PASS**
