# FLOW SIMPLIFICATION — Phase 8.98

**Date** : 11 juin 2026  
**Mission** : Réduire la charge cognitive — parcours linéaire par mode.

---

## Avant → Après

| Zone | Avant | Après |
|------|-------|-------|
| Hub aperçu | 13 chips + 3 panneaux + checklist | Hero + Smart Hub (1 CTA) |
| Création catégorie | 16 catégories mixtes | 6–9 catégories filtrées par mode |
| Liste MC stats | Invités·Billets·Scans·Revenus | Stats mode-aware |
| Statistiques | KPI 6 colonnes + Revenus inviter | KPI 4 colonnes mode + Revenus vendre only |
| Wallet Hub | Titre « Revenus » partout | « Accès & présences » (inviter) |
| Modules | Invitations + Billets accessibles | Garde-routes redirect |

---

## Parcours création (inchangé structurellement)

```
Universe (INVITER/VENDRE)
  → Catégorie (filtrée)
  → Photo → Infos → Lieu → Participants → Style → Preview → Publish
```

**Simplification participants** :
- INVITER : rôles + devis accès (qty, unitaire, total, palier)
- VENDRE : billetterie + commission RPC (pas de calcul JS commission)

---

## Parcours Hub INVITER (7 étapes)

Accès → Quantités → Invités → Distribuer → Équipe → Jour J → Clôture

Une étape visible = une intention claire.

---

## Parcours Hub VENDRE (8 étapes)

Billets → Prix → Stock → Publier → Partager → Ventes → Jour J → Clôture

Lien public généré à l'étape Partager / Publier.

---

## Navigation simplifiée

| Niveau | Comportement |
|--------|--------------|
| Hub aperçu | Smart Hub only + lien paramètres |
| Module Hub | Nav horizontale **filtrée** (8–10 items max, ordre mode) |
| Accueil | 1 MC focus + prochaine action |

---

## Ce qui n'a PAS été ajouté

- Marketplace
- Fil social / feed
- Points, niveaux, badges gamification

---

## Métriques de succès (5 secondes)

1. Mode INVITER ou VENDRE ? → Badge hero + Smart Hub
2. Prochaine action ? → CTA unique Smart Hub
3. Où en suis-je ? → Étape X/N + %
4. Chemin Jour J ? → Strip étapes + statut phase
5. Partager / vendre ? → Étape Distribuer (inviter) ou Partager (vendre)

---

## Fichiers impactés

- `app/(tabs)/evenements/[id]/index.tsx` — simplification majeure
- `lib/smart-hub-engine.ts` — nouveau
- `lib/mode-operating-system.ts` — nouveau
- `components/event-hub/SmartHubPanel.tsx` — nouveau
