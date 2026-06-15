# HOME MOTHER CARD FIRST — Phase 8.9

**Date** : 11 juin 2026  
**Principe** : L'utilisateur gère un événement, pas INVORA.

---

## CAS 1 — Aucune Mother Card

**Affichage unique** :
- Mock Mother Card (aperçu produit minimal)
- CTA **Créer ma Mother Card**

Aucun widget secondaire · aucun KPI · aucun filtre.

---

## CAS 2+ — Au moins une Mother Card

| Élément | Rôle |
|---------|------|
| **Header** | « Votre événement » + bouton **+** (créer) |
| **Principale** | `ExperienceHeroCard` featured → Hub |
| **Récente** | `MotherCardStrip` (si ≥ 2) → Hub |
| **Voir toutes** | Lien si ≥ 3 → tab Mother Cards |
| **Filtres** | Uniquement si ≥ 8 événements |

---

## Supprimé / repoussé

- Bouton « Nouvelle Mother Card » concurrent en haut
- Titre « Mes Mother Cards » sur accueil (réservé à l'onglet dédié)
- Liste longue par défaut (max 2 cartes visibles)

---

## Verdict Phase 8.9

**PASS** — Accueil = portail vers l'événement actif · Créer ou Continuer uniquement.
