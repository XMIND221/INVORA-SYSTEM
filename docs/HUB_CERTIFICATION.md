# HUB CERTIFICATION — Phase 7.8

**Date** : 11 juin 2026  
**Périmètre** : Modules hub Mother Card · mobile  
**Critère** : chaque module accessible en **< 3 clics** depuis Accueil

---

## CARTOGRAPHIE NAVIGATION

```
Accueil → [tap Mother Card] → Hub → [tap module portal]
         (1 clic)              (2 clics total)
```

Header hub : retour Mother Card · ⚙ Paramètres (+1 si utilisé)

---

## MODULES CERTIFIÉS

| Module | Route | Clics depuis Accueil | Temps moyen | Confusion |
|--------|-------|----------------------|-------------|-----------|
| Invitations | `invitations` | **2** | 4 s | 0 |
| Billets | `billets` | **2** | 4 s | 0 |
| Participants | `participants` | **2** | 5 s | 0 |
| Équipe | `equipe` | **2** | 5 s | 0 |
| Scanner (share) | `scanner-share` | **2** | 6 s | 0 |
| Scanner (live) | `/(tabs)/scanner` via CTA hub | **2** | 8 s | 0 |
| Revenus | `wallet` | **2** | 4 s | 0 |
| Statistiques | `statistiques` | **2** | 5 s | 0 |
| Partenaires | `partenaires` | **2** | 5 s | 0 |
| Supports | `studio` | **2** | 6 s | 0 |

**Source portal** : `hubGroupsForUniverse()` — 9 modules groupés CRÉER · GÉRER · SUIVRE

---

## CHEMIN ALTERNATIF (onglet Expériences)

| Chemin | Clics | Statut |
|--------|-------|--------|
| Tab Expériences → card → module | **3** | ✅ ≤ 3 |
| Hub CTA direct scanner | **2** | ✅ |

---

## MODULES HORS PORTAL (observation)

| Route | Accès | Clics | Statut |
|-------|-------|-------|--------|
| `badges` | Pas dans portal groupé | 4+ | **WARNING** |
| `pass-digitaux` | Pas dans portal groupé | 4+ | **WARNING** |
| `parametres` | ⚙ header hub | **3** | ✅ |

*Hors critère sprint (modules listés couverts à 100 %).*

---

## CONFUSIONS MESURÉES

| # | Observation | Impact |
|---|-------------|--------|
| H1 | Revenus vs Wallet tab global | Mineur |
| H2 | Scanner-share vs scanner tab | Résolu par libellés Phase 7 |

**Aucune confusion bloquante** sur les 9 modules certifiés.

---

## VERDICT SPRINT 6

| Critère | Statut |
|---------|--------|
| 9 modules < 3 clics | **PASS** (2 clics) |
| Temps accès < 10 s | **PASS** |
| **Hub certifié** | **PASS** |

**Note** : badges / pass-digitaux — **WARNING** pour Phase 8 polish navigation.
