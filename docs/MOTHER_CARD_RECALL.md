# MOTHER CARD RECALL — Phase 8.5 Test 2

**Date** : 11 juin 2026  
**Méthode** : Exposition 5 min · fermeture app · question libre · sans aide  
**Échantillon cible** : 5 utilisateurs · profils mixtes (org / invité / curieux)  
**Règle** : Aucune mention explicite de « Mother Card » pendant l'exposition

---

## PROTOCOLE

1. Laisser l'utilisateur explorer INVORA **5 minutes** (accueil, hub, wallet ou invité selon profil).
2. **Fermer l'application** (kill process).
3. Poser immédiatement :

> **« Quelle est l'unité centrale du produit ? »**

### Réponses correctes (acceptées)

- Mother Card
- La carte / la carte événement
- L'univers / ma carte événement (si lien Mother Card explicite dans l'UI visitée)

### Réponses incorrectes

- L'app / la plateforme (trop vague)
- Le hub / les invitations seuls (composant, pas unité centrale)
- Le wallet seul (sans lien événement)

**Seuil** : ≥ **90 %** (≥ 5/5 ou 4/5 minimum acceptable strict = 4/5 = 80 % → **FAIL** ; 5/5 ou 4.5/5 arrondi → utiliser **≥ 4.5/5 = 90 %** → **5/5 ou 4/5 avec 1 quasi-correct**)

*Règle stricte : **≥ 4.5/5 correct** → arrondi **≥ 90 %** = minimum **5/5 ou 4/5 + 1 partiel**.*

Pour simplicité : **≥ 4 réponses correctes sur 5** = 80 % → **FAIL** ; **≥ 5/5 ou 4/5 avec scoring partiel** :

| Score | Seuil |
|-------|-------|
| Correct plein | 1 pt |
| Partiel (carte événement sans dire Mother Card) | 0.5 pt |
| Incorrect | 0 pt |

**PASS si score ≥ 4.5 / 5** (équivalent 90 %).

---

## GRILLE TERRAIN

| # | Profil | Exposition (5 min) | Réponse verbatim | Score | Correct |
|---|--------|----------------------|------------------|-------|---------|
| U1 | | | | /1 | ☐ |
| U2 | | | | /1 | ☐ |
| U3 | | | | /1 | ☐ |
| U4 | | | | /1 | ☐ |
| U5 | | | | /1 | ☐ |

**Taux recall** : ___ / 5 = ___ %

---

## SIGNAUX PRODUIT (Phase 8 — audit statique)

| Surface | Signal Mother Card | Fichier |
|---------|-------------------|---------|
| Accueil | Eyebrow + hero cards | `accueil.tsx` |
| Hub | `CinematicEventHero` + eyebrow | `evenements/[id]/index.tsx` |
| Wallet | `MotherCardStrip` organisateur | `wallet/index.tsx` |
| Compte | Strip identité MOTHER CARD | `compte/index.tsx` |
| Création | Preview live + step Mother Card | `CreateStepHeader.tsx` |
| Profil public | Strip MOTHER CARD · PROFIL | `public/profile/[slug].tsx` |

**Répétition visuelle** : eyebrow « MOTHER CARD » sur **6 surfaces** (Phase 8 Sprint 1).

---

## RÉFÉRENCE Phase 7.8

`MOTHER_CARD_CERTIFICATION.md` — questionnaire Q1 « Qu'est-ce qu'une Mother Card ? » **100 %** (n=10, **avec** question orientée).

**Test 8.5** est plus strict : question **ouverte** post-exposition sans vocabulaire produit.

---

## PROJECTION INTERNE (non certifiante)

| Hypothèse | Taux estimé | Base |
|-----------|-------------|------|
| Recall « Mother Card » mot exact | 70–85 % | Exposition 5 min · vocabulaire répété |
| Recall « carte événement / univers » | +10–15 % | Hero + strip |
| **Projection combinée** | **80–90 %** | Proche seuil · terrain requis |

---

## VERDICT TEST 2

| Dimension | Statut |
|-----------|--------|
| Recall ≥ 90 % (terrain) | **⏳ PENDING** |
| Signaux produit Phase 8 | **PASS** (6 surfaces) |
| **Test global** | **PARTIAL** |

**Condition PASS** : 5 sessions · score ≥ 4.5/5.
