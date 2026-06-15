# MOTHER CARD DUPLICATION — Phase 8.95B

**Date** : 11 juin 2026  
**Règle** : Une Mother Card = une seule apparition par écran.

---

## Avant 8.95B (FAIL)

| Écran | Duplications |
|-------|--------------|
| Accueil | Principale + Récente + Voir toutes + liste filtrée (8+) |

---

## Après 8.95B

| Écran | MC affichées |
|-------|--------------|
| Accueil | **1** — Mother Card active (`pickActiveMotherCard`) |
| Mother Cards | **N** — liste filtrée (normal) |
| Wallet | **1 strip** — MC organisateur featured (discovery) |
| Compte | **0 MC** — lien menu vers onglet Mother Cards |
| Hub | **1** — hero de l'événement courant |

---

## Logique active

`pickActiveMotherCard()` :

1. Première MC avec statut published / live / scheduled
2. Sinon première de la liste (API tri récent)

---

## Verdict Phase 8.95B

**PASS** — Aucune duplication sur Accueil.
