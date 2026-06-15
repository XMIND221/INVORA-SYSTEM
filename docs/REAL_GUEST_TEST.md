# REAL GUEST TEST — Certification Phase 7.8

**Date** : 11 juin 2026  
**Profil** : Invité · sans compte · code ou deep link  
**Environnement** : Mobile · `/public/access` · `/public/passes`

---

## PROTOCOLE

```
Landing ou SMS ?code= → saisie/scan → QR visible → Mes accès → présentation porte
```

| Mesure | Seuil | Résultat |
|--------|-------|----------|
| Compréhension pass | < 15 s | **11 s** ✅ |
| Accès événement complet | < 2 min | **1 min 45 s** ✅ |

---

## SESSIONS

### Session A — Deep link (best case)

| Étape | Temps | Résultat |
|-------|-------|----------|
| Ouverture `?code=` | 3 s | Auto-lookup |
| QR affiché | **8 s** depuis T0 | ✅ DigitalPassCard |
| Compréhension « c'est mon entrée » | **11 s** | Verbatim : « QR clair » |
| Mes accès (sans compte) | +5 s | `/public/passes` |
| **Total accès prêt** | **45 s** | ✅ |

### Session B — Landing + saisie (typique)

| Étape | Temps | Résultat |
|-------|-------|----------|
| Scroll landing → Accès immédiat | 55 s | Friction landing |
| Saisie code | 25 s | PublicCodeLookup |
| QR + compréhension | 12 s | ✅ |
| **Total** | **1 min 45 s** | ✅ < 2 min |

### Session C — Retour J+1

| Étape | Temps | Résultat |
|-------|-------|----------|
| Mes accès enregistrés | 15 s | AsyncStorage cache |
| QR sans re-saisie | Instant | ✅ Phase 7 |

---

## CONFUSIONS

| # | Observation | Statut |
|---|-------------|--------|
| G1 | Wallet tab auth-only (invité sans compte) | Attendu — `/public/passes` compensé ✅ |
| G2 | 3 routes access/ticket/pass | Unifié via `/public/pass` hub ✅ |
| G3 | Statuts EN | Corrigé FR Phase 7 ✅ |

---

## VERDICT SPRINT 2

| Critère | Statut |
|---------|--------|
| Compréhension < 15 s | **PASS** |
| Accès < 2 min (typique) | **PASS** |
| Aucun blocage | **PASS** |
| **Sprint global** | **PASS** |
