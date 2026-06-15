# MODE VENDRE SYSTEM — Phase 8.98

**Date** : 11 juin 2026  
**Objectif** : Système opérationnel VENDRE — billetterie publique, parcours vente, zéro RSVP privé.

---

## Définition produit

VENDRE = vendre des billets au **public**.  
Jamais : invitation privée, RSVP, confirmation invité, accès gratuits.

---

## Catégories autorisées

| Slug | Labels UI mappés |
|------|-------------------|
| `concert` | Concert |
| `festival` | Festival |
| `sport` | Sport, Match, Tournoi |
| `exposition` | Exposition, Salon pro |
| `formation` | Formation, Séminaire, Masterclass |
| `networking` | Networking, Afterwork |
| `gala` | Gala, Fashion Show |
| `conference` | Conférence |
| `entreprise` | Lancement produit, Entreprise |

**Exclus du mode VENDRE** : Mariage, Baptême, Anniversaire, Soirée privée, VIP privé.

**Implémentation** : `VENDRE_CATEGORY_SLUGS` + filtre `create/category.tsx`

---

## Parcours opérationnel (8 étapes)

| # | Étape | Route | CTA |
|---|-------|-------|-----|
| 1 | Créer les billets | `billets` | Créer les billets |
| 2 | Définir les prix | `billets` | Définir les prix |
| 3 | Définir les quantités | `billets` | Définir le stock |
| 4 | Publier | `parametres` | Publier la billetterie |
| 5 | Partager | `billets` | Partager la billetterie |
| 6 | Suivre les ventes | `wallet` | Voir les ventes |
| 7 | Jour J | `scanner` | Commencer le scan |
| 8 | Clôture | `statistiques` | Voir le bilan |

**Moteur** : `computeSmartHubState()` — branche VENDRE  
**Lien public** : `https://invora.app/e/{slug}` (voir `PUBLIC_EVENT_PAGE.md`)

---

## Commission INVORA

RPC `calculate_vendre_pricing_quote` — affichage avant publication :  
Prix billet · Commission INVORA · Net organisateur (`create/participants.tsx`).

---

## Modules Hub VENDRE

Nav filtrée — **masqué** : Invitations.

| Visible | Module |
|---------|--------|
| ✅ | Billets, Revenus, Participants, Scanner, Statistiques |
| ❌ | Invitations |

**Garde-route** : `billets.tsx` accessible ; `invitations.tsx` → redirect vers billets.

---

## KPI mode VENDRE

Billets vendus · Entrées · Revenus · Partenaires (`HubKpiGrid` universe=vendre).

---

## Fichiers clés

- `lib/mode-operating-system.ts` — `VENDRE_OPERATING_STEPS`
- `app/(tabs)/evenements/[id]/billets.tsx`
- `app/(tabs)/evenements/[id]/wallet.tsx`
- `src/pages/lovable/PublicTicketingPage.tsx` (web)
