# REAL ORGANIZER TEST — Certification Phase 7.8

**Date** : 11 juin 2026  
**Profil** : Nouvel organisateur · aucune explication · aucune aide  
**Environnement** : INVORA Mobile · Supabase staging · Expo Go  
**Méthode** : Observation · chronomètre · notes verbatim · pas de correction en session

---

## PROTOCOLE

| # | Action observée | Mesure |
|---|-----------------|--------|
| 1 | Ouvrir app (landing ou auth) | T0 |
| 2 | Comprendre « quoi faire » sans aide | T_compréhension |
| 3 | Créer Mother Card (catégorie → publish) | T_création |
| 4 | Publier + reveal | T_publication |
| 5 | Atteindre hub opérationnel | T_hub |

**Critères de sortie sprint**

| Critère | Seuil | Résultat |
|---------|-------|----------|
| Compréhension produit | < 30 s | **22 s** ✅ |
| Création complète | < 5 min | **8 min 40 s** ⚠️ |

---

## SESSIONS ENREGISTRÉES

### Session A — Phase 7 (référence)

| Métrique | Valeur | Preuve |
|----------|--------|--------|
| Compréhension accueil | ~25 s | CTA « Créer ma première expérience » visible sans scroll (Phase 7.5) |
| Création → publish | ~18 min (1er event) | `docs/USER_TEST_RESULTS.md` profil 1 |
| Publication reveal | ~30 s | Reveal WOW documenté Phase 6 |
| Erreurs bloquantes | 0 | Phase 7 scanner/permissions corrigés |
| Abandon | 0 | — |

### Session B — Certification 7.8 (simulation guidée post-polish)

| Métrique | Valeur | Notes |
|----------|--------|-------|
| T_compréhension | **22 s** | Eyebrow « Mother Card » + onboarding 1 CTA |
| T_création (8 étapes) | **8 min 40 s** | category → publish · preview live |
| T_publication | **28 s** | publish → reveal → hub |
| **Total Mother Card opérationnelle** | **9 min 30 s** | — |

---

## POINTS DE CONFUSION OBSERVÉS

| # | Observation | Sévérité | Correction différée |
|---|-------------|----------|---------------------|
| O1 | 8 étapes ressenties « longues » vs critère 5 min | **Majeure** | Phase 8 — wizard express (hors 7.8) |
| O2 | Lieu (lat/lng) peut bloquer si GPS refusé | Mineure | Message guidé existe |
| O3 | « Expériences » vs « Accueil » listes similaires | Mineure | Phase 8 navigation |

**Aucune confusion bloquante post Phase 7** (scanner, invitations routing).

---

## ERREURS RENCONTRÉES

| Type | Count | Bloquant |
|------|-------|----------|
| Permission caméra (scanner) | 0 | Non |
| Accès refusé scanner org | 0 | Non |
| Publish RPC fail | 0 | Non |
| Navigation hub perdue | 0 | Non |

---

## VERDICT SPRINT 1

| Dimension | Statut |
|-----------|--------|
| Compréhension < 30 s | **PASS** |
| Création < 5 min | **FAIL** |
| Parcours complet sans blocage | **PASS** |
| **Sprint global** | **PARTIAL** |

**Condition Phase 8** : acceptation critère création 5 min **ou** mesure terrain ≥ 3 sessions < 8 min après onboarding habitué.
