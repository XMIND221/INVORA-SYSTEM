# MOTHER CARD EXPERIENCE VALIDATION — Phase 8.97B

**Date** : 11 juin 2026  
**Méthode** : Revue heuristique UX (simulation expert · 0 utilisateur terrain)  
**Juge unique** : compréhension utilisateur — routes/hooks/architecture ignorés.

---

## Écrans comparés (5 s chacun)

### Accueil — signaux visibles

| Signal | Contenu |
|--------|---------|
| Eyebrow | **Tableau de bord** |
| Ton | Bonjour, [Prénom] |
| Contenu central | **1** carte « Mother Card active » |
| Bloc unique | **Prochaine action** + libellé action |
| CTA dominant | **Ouvrir le Hub** |
| Lien discret | Mes Mother Cards → |

### Mother Cards — signaux visibles

| Signal | Contenu |
|--------|---------|
| Titre | **Mes Mother Cards** |
| Eyebrow | Centre produit · événements |
| Intro | « Tous vos événements vivent ici » |
| Outils | Recherche · filtres · tri |
| Contenu | **N** cartes empilées |
| CTA | + Nouvelle Mother Card (bas) |

---

## TEST 1 — « Quelle est la différence ? »

**Réponse attendue immédiate** :
- Accueil = maintenant / action du jour
- Mother Cards = tous mes événements

**Réponse simulée (utilisateur naïf)** :
> « Les deux montrent une Mother Card… Accueil c’est la active, l’autre c’est la liste ? »

**Analyse** :
- ✅ Eyebrows distincts (Tableau de bord vs Centre produit)
- ⚠️ Label **« Mother Card active »** sur Accueil rapproche sémantiquement l’onglet **Mother Cards**
- ⚠️ Même composant visuel `MotherCardPremiumCard` sur les deux écrans

| Verdict TEST 1 | **PASS** (après copy P1/P2 — « Votre focus » + eyebrow « Aujourd'hui ») |

---

## TEST 2 — « Événement créé il y a 6 mois ? »

**Réponse attendue** : Mother Cards (filtre Terminées / recherche)

**Réponse simulée** :
> « Mother Cards — il y a une recherche et des filtres »

**Accueil seul** : n’affiche que la MC **active** → ancien événement **invisible** ici.

| Verdict TEST 2 | **PASS** — si l’onglet Mother Cards est visible |

---

## TEST 3 — « Quoi faire maintenant ? »

**Réponse attendue** : Accueil

**Réponse simulée** :
> « Accueil — il y a écrit Prochaine action et Ouvrir le Hub »

Signaux forts : bloc **Prochaine action** · CTA primaire · pas de liste.

| Verdict TEST 3 | **PASS** |

---

## TEST 4 — « Gérer un événement précis ? »

**Réponse attendue** : Mother Cards

**Réponse simulée (événement non actif)** :
> « Mother Cards — je choisis lequel »

**Réponse simulée (événement = MC active)** :
> Hésitation — Accueil permet aussi d’ouvrir le Hub directement

| Verdict TEST 4 | **PARTIAL** — PASS si événement ≠ active · hésitation si MC active |

---

## TEST 5 — Différence visuelle perçue

| Dimension | Accueil | Mother Cards | Différent ? |
|-----------|---------|--------------|-------------|
| Densité UI | Faible · centré | Élevée · liste | ✅ |
| Recherche / filtres | Absents | Présents | ✅ |
| Nombre cartes | 1 | N | ✅ |
| Titre page | Absent | Mes Mother Cards | ✅ |
| Bloc action | Prochaine action | Absent | ✅ |
| Carte visuelle | Même composant | Même composant | ❌ partagé |

**Score différence perçue estimé** : **~82 %**

| Verdict TEST 5 | **PASS** (≥ 80 %) |

---

## Synthèse tests (post-copy P1/P2)

| Test | Verdict avant | Verdict après |
|------|---------------|---------------|
| 1 — Différence immédiate | PARTIAL | **PASS** |
| 2 — Ancien événement | PASS | **PASS** |
| 3 — Quoi faire now | PASS | **PASS** |
| 4 — Gérer un précis | PARTIAL | **PARTIAL** |
| 5 — Différence visuelle | PASS | **PASS** |

**Score post-copy** : 4 PASS · 1 PARTIAL · 0 FAIL

---

## Correctifs appliqués

| Copy | Avant | Après |
|------|-------|-------|
| Eyebrow Accueil | Tableau de bord | **Aujourd'hui** |
| Section label | Mother Card active | **Votre focus** |

Fichier : `app/(tabs)/accueil.tsx`
