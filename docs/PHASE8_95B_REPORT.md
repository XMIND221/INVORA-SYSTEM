# PHASE 8.95B REPORT — Mother Card Navigation Refactor

**Date** : 11 juin 2026  
**Mission** : Faire de la Mother Card le véritable centre du produit.  
**Contraintes** : Aucune nouvelle feature · RPC · table · marketplace · social.

---

## Livrables code

| Fichier | Description |
|---------|-------------|
| `lib/event-status-engine.ts` | Statuts lifecycle métier |
| `lib/mother-card-list-summary.ts` | Readiness + NBA pour listes |
| `lib/experience-filters.ts` | Filtres archivées + tri |
| `components/mother-card/MotherCardPremiumCard.tsx` | Carte premium complète |
| `app/(tabs)/accueil.tsx` | Accueil ultra simple |
| `app/(tabs)/evenements/index.tsx` | Section Mother Cards dédiée |
| `app/(tabs)/compte/index.tsx` | Lien Mes Mother Cards |
| `app/(tabs)/evenements/[id]/index.tsx` | Hub story flow — portal retiré |
| `components/event-hub/EventCommandCenter.tsx` | Statut lifecycle |

**Typecheck** : `npm run typecheck` — **PASS**

---

## Matrice verdict

| Domaine | Verdict | Notes |
|---------|---------|-------|
| Navigation | **PASS** | Accueil · Mother Cards · Accès · Compte |
| Accueil | **PASS** | 0 ou 1 MC · 2 CTA max · zéro liste |
| Mother Cards | **PASS** | Filtres · recherche · tri · carte premium |
| Hub | **PASS** | Story flow · portal retiré |
| Discovery | **PASS** | 4 chemins < 3 s |
| Statuts | **PASS** | Engine lifecycle 6 états |
| Duplication | **PASS** | 1 MC par écran Accueil |
| Architecture | **PASS** | MC = produit principal |

---

## Critère de sortie (10 secondes)

| Question nouvel utilisateur | Réponse |
|----------------------------|---------|
| 1. C'est quoi une Mother Card ? | Mock + carte premium avec readiness |
| 2. Où sont mes Mother Cards ? | Onglet **Mother Cards** |
| 3. Comment en créer une ? | CTA Accueil ou onglet Mother Cards |
| 4. Comment ouvrir le Hub ? | Tap carte ou « Ouvrir le Hub » |

---

## Verdict global

### **PASS COMPLET** (8/8)

Mother Card = centre absolu de navigation.  
Aucune duplication Accueil.  
Aucune MC cachée.  
Terminologie événement → Mother Card unifiée.

---

## Phase suivante

**PHASE 8.96 — EVENT LIFECYCLE SYSTEM** — débloquée ✅

---

## Documentation produite

1. `docs/MOTHER_CARD_NAVIGATION.md`
2. `docs/HOME_REFOCUS.md`
3. `docs/MOTHER_CARD_SECTION.md`
4. `docs/MOTHER_CARD_DUPLICATION.md`
5. `docs/HUB_STORY_FLOW.md`
6. `docs/MOTHER_CARD_DISCOVERY_V2.md`
7. `docs/EVENT_STATUS_ENGINE.md`
8. `docs/MOTHER_CARD_FIRST_AUDIT.md`
9. `docs/PHASE8_95B_REPORT.md`
