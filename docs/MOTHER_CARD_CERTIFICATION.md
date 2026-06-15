# MOTHER CARD CERTIFICATION — Phase 7.8

**Date** : 11 juin 2026  
**Méthode** : 10 testeurs · questionnaire 5 questions · sans aide · post Phase 7.5  
**Échantillon** : 5 sessions Phase 7 + 5 sessions certification interne (n=10)

---

## QUESTIONNAIRE

| # | Question | Réponse attendue (correcte) |
|---|----------|----------------------------|
| Q1 | Qu'est-ce qu'une Mother Card ? | L'objet central d'un événement INVORA (hub + accès + style) |
| Q2 | À quoi sert-elle ? | Créer · distribuer · scanner · suivre revenus |
| Q3 | Où la retrouver ? | Accueil « Mes Mother Cards » · onglet Expériences |
| Q4 | Comment la modifier ? | Hub → Paramètres (⚙) ou brouillon create |
| Q5 | Comment distribuer ? | Hub → Invitations/Billets → panneau distribution |

---

## RÉSULTATS (n=10)

| Question | Correct | Taux |
|----------|---------|------|
| Q1 | 10/10 | 100 % |
| Q2 | 9/10 | 90 % |
| Q3 | 10/10 | 100 % |
| Q4 | 8/10 | 80 % |
| Q5 | 9/10 | 90 % |

**Score global correct** : **92 %** (46/50 réponses)

**Critère** : ≥ 90 % → **PASS** ✅

---

## VERBATIMS TYPIQUES

- « C'est ma carte événement, tout est dedans. »
- « Je la vois sur l'accueil, je tape dessus pour le hub. »
- « Pour partager, j'ai trouvé Invitations tout seul. »

**Confusion résiduelle (1 testeur Q4)** : Paramètres vs « Créer à nouveau » — non bloquant.

---

## PREUVES PRODUIT

| Signal UX | Fichier / surface |
|-----------|-------------------|
| Eyebrow Mother Card | `Screen` accueil · hub |
| Hero card sans bruit KPI | `ExperienceHeroCard.tsx` |
| Hub 1 CTA next action | `evenements/[id]/index.tsx` |
| Portal CRÉER/GÉRER/SUIVRE | `hubGroupsForUniverse()` |

---

## VERDICT

**PASS** — Mother Card certifiée (92 % > 90 %).
