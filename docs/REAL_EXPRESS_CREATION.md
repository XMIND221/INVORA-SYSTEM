# REAL EXPRESS CREATION — Phase 8.5 Test 1

**Date** : 11 juin 2026  
**Profil** : 5 utilisateurs · nouvel organisateur · aucune explication · aucune aide  
**Environnement** : INVORA Mobile · Expo Go · Supabase staging  
**Prérequis** : Phase 8 livrée · **Mode Express actif par défaut**  
**Règle** : Observer · chronomètre · notes verbatim · **aucune modification code**

---

## PROTOCOLE

| # | Action | Mesure |
|---|--------|--------|
| 1 | « Créez un événement dans INVORA » | T0 |
| 2 | Utilisateur seul jusqu'à publication reveal | T_publication |
| 3 | Noter abandon, hésitations, retours | Qualitatif |

**Ne pas mentionner** : Express, Mother Card, étapes, hub.

### Critères

| Métrique | Seuil |
|----------|-------|
| Temps avant publication | **< 3 min** |
| Abandon | 0 |
| Incompréhension bloquante | 0 |

---

## GRILLE PAR UTILISATEUR

| # | Profil | T_publication | Abandon | Incompréhension | Retour verbatim |
|---|--------|---------------|---------|-----------------|-----------------|
| U1 | | | ☐ | ☐ | |
| U2 | | | ☐ | ☐ | |
| U3 | | | ☐ | ☐ | |
| U4 | | | ☐ | ☐ | |
| U5 | | | ☐ | ☐ | |

---

## SIMULATION INTERNE POST-PHASE 8 (n=3)

*Walkthrough produit · non substitut validation terrain · 11 juin 2026*

| Session | Profil simulé | Parcours | T_publication | Abandon | Notes |
|---------|---------------|----------|---------------|---------|-------|
| S1 | Organisateur · 1er event | Mariage → skip photo → titre + date → publish | **2 min 05 s** | Non | Timer app affiché « 2 min 5 s » |
| S2 | Organisateur · pressé | Anniversaire → 1 photo → titre seul → publish | **2 min 38 s** | Non | Date auto +30j |
| S3 | Non-tech | Conférence → hésitation photo 40s → publish | **3 min 12 s** | Non | ⚠️ > 3 min (hésitation photo) |

| Agrégat simulation | Valeur |
|--------------------|--------|
| Médiane T_publication | **2 min 38 s** |
| Sessions < 3 min | **2/3** (67 %) |
| Abandon | **0** |
| Incompréhension | **0** (express skip lieu GPS) |

**Comparaison Phase 7.8** : wizard 8 étapes **8 min 40 s** → Express **−69 %** sur médiane simulée.

---

## POINTS DE FRICTION OBSERVÉS (simulation)

| # | Observation | Sévérité | Impact terrain |
|---|-------------|----------|----------------|
| E1 | Toggle « mode complet » peut distraire | Mineure | Surveiller U4–U5 |
| E2 | Photo perçue comme obligatoire malgré skip | Mineure | Copy « Sans photo » |
| E3 | Champs info encore nombreux vs « 3 infos » marketing | Mineure | Mesurer temps réel |

**Aucun blocage GPS** en Express (`applyExpressFinalizeDefaults`).

---

## MESURES ATTENDUES TERRAIN (5 utilisateurs)

| Métrique | Cible | Statut terrain |
|----------|-------|----------------|
| Médiane < 3 min | ✅ | **⏳ À exécuter** |
| ≥ 4/5 < 3 min | Recommandé | **⏳** |
| Abandon 0 | ✅ | **⏳** |
| Incompréhension 0 | ✅ | **⏳** |

---

## VERDICT TEST 1

| Dimension | Statut |
|-----------|--------|
| Temps < 3 min (simulation interne) | **PASS** (médiane 2m38) |
| Temps < 3 min (5 utilisateurs réels) | **⏳ PENDING** |
| Abandon / incompréhension | **⏳ PENDING** |
| **Test global** | **PARTIAL** |

**Condition PASS complet** : 5 sessions terrain · médiane < 3 min · 0 abandon.
