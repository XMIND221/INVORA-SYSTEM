# MODE INVITER SYSTEM — Phase 8.98

**Date** : 11 juin 2026  
**Objectif** : Système opérationnel INVITER — accès privés, parcours guidé, zéro billetterie.

---

## Définition produit

INVITER = inviter des personnes à un **événement privé**.  
Jamais : billetterie, vente, panier, checkout, revenus billet.

---

## Catégories autorisées

| Slug | Label UI |
|------|----------|
| `mariage` | Mariage |
| `bapteme` | Baptême |
| `anniversaire` | Anniversaire |
| `soiree_privee` | Soirée privée / cérémonie |
| `experience_vip` | Expérience VIP |
| `conference` | Conférence sur invitation |

**Implémentation** : `lib/mode-operating-system.ts` → `INVITER_CATEGORY_SLUGS`  
**Filtrage création** : `create/category.tsx` via `categoriesForUniverse('inviter', …)`

**Écarts catalogue** (P1) : Fiançailles, Réunion familiale, Événement associatif — slugs dédiés à ajouter.

---

## Parcours opérationnel (7 étapes)

| # | Étape | Route Hub | CTA |
|---|-------|-----------|-----|
| 1 | Créer les types d'accès | `invitations` | Créer les accès |
| 2 | Définir les quantités | `invitations` | Définir les quantités |
| 3 | Ajouter les invités | `invitations` | Ajouter les invités |
| 4 | Distribuer | `invitations` | Distribuer |
| 5 | Préparer l'équipe | `equipe` | Préparer l'équipe |
| 6 | Jour J | `scanner` (tab) | Commencer le scan |
| 7 | Clôture | `statistiques` | Voir le bilan |

**Moteur** : `lib/smart-hub-engine.ts` → `computeSmartHubState()`  
**UI Hub** : `components/event-hub/SmartHubPanel.tsx`

---

## Tarification accès INVORA

Grille backend RPC `calculate_inviter_pricing_quote` / `inviter_total` — paliers 950→300 FCFA.  
`total = quantité × prix unitaire du palier` (pas de tarification progressive par rang).  
1 crédit = 1 accès. Affichage création : quantité, prix unitaire, total, prochain palier.

---

## Modules Hub INVITER

Nav filtrée (`hubSectionsForUniverse`) — **masqué** : Billets, Revenus (titre wallet = « Accès & présences »).

| Visible | Module |
|---------|--------|
| ✅ | Invitations, Participants, Pass, Équipe, Scanner, Badges, Statistiques |
| ❌ | Billets |
| ⚠️ | Revenus (Finance organisateur seulement si commissions partenaires) |

**Garde-route** : `invitations.tsx` accessible ; `billets.tsx` → redirect vers invitations.

---

## KPI mode INVITER

Liste MC, Accueil, Statistiques : Invités · Entrées · Accès · Confirmés — pas Billets/Revenus billetterie.

---

## Fichiers clés

- `lib/mode-operating-system.ts`
- `lib/smart-hub-engine.ts`
- `app/(tabs)/evenements/[id]/index.tsx`
- `app/(tabs)/evenements/[id]/invitations.tsx`
