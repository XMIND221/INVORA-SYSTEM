# BUSINESS FLOW VALIDATION — INVITER vs VENDRE

**Date** : 11 juin 2026  
**Mission** : Vérifier la cohérence et la distinction des parcours INVITER et VENDRE avant branchement final.  
**Référence UI** : Event OS (`event-os-main.zip`) porté dans `apps/mobile/`.  
**Périmètre** : Mobile Expo — création, liste Mother Cards, Hub, modules, statistiques, revenus.

---

## Principe rappelé

| Univers | Objectif | Vocabulaire attendu |
|---------|----------|---------------------|
| **INVITER** | Inviter des personnes | invités, confirmations, présences, entrées, participants |
| **VENDRE** | Vendre des accès | billets, prix, ventes, revenus, commissions, transactions |

Les deux univers partagent Mother Card, Hub, Scanner, Pass, Équipe, Partenaires — mais **pas le même langage ni la même priorité de modules**.

---

## Réponses aux 8 questions

| # | Question | Verdict | Synthèse |
|---|----------|---------|----------|
| 1 | Un utilisateur comprend-il immédiatement s'il est dans INVITER ou VENDRE ? | **PARTIAL** | Mode visible à la création, sur la liste MC et le hero Hub — moins sur les écrans modules |
| 2 | Les écrans utilisent-ils le bon vocabulaire ? | **PARTIAL** | Moteurs métier OK ; grilles KPI et nav Hub mélangent encore les deux lexiques |
| 3 | Les CTA sont-ils différents selon le mode ? | **PASS** | Next actions, checklist et timeline adaptés par `event-hub-os` / `event-readiness` |
| 4 | Le Hub change-t-il réellement selon le mode ? | **PARTIAL** | `HubModePanel` + `hubGroupsForUniverse` oui ; barre `EventOsHubSectionNav` statique non |
| 5 | Les statistiques changent-elles selon le mode ? | **PARTIAL** | Distribution intelligente filtrée ; `HubKpiGrid` et bloc Revenus identiques pour les deux |
| 6 | Les revenus apparaissent-ils uniquement quand pertinents ? | **PARTIAL** | Écran wallet module adapté ; titre « Revenus », timeline, liste MC et stats exposent encore revenus en INVITER |
| 7 | Aucun écran INVITER ne parle de billetterie ? | **PARTIAL** | Pas de billetterie active sur le flux création INVITER ; fuites via nav Hub, KPI « Billets », libellé distribution VENDRE sur hero inviter absent mais nav inverse présente |
| 8 | Aucun écran VENDRE ne parle de RSVP / invitations ? | **PARTIAL** | Module `billets.tsx` propre ; route `invitations` reste accessible depuis la nav Hub pour un event VENDRE |

---

## Détail par question

### 1. Compréhension immédiate du mode

**Ce qui fonctionne**

- **Création** : premier écran = choix explicite INVITER / VENDRE (`create/universe.tsx`, `CreateUniversePicker.tsx`).
- **Liste Mother Cards** : badge `formatUniverseLabel` + dégradé or / bleu (`EventOsMotherCardItem.tsx`).
- **Hub aperçu** : badge INVITER/VENDRE sur `CinematicEventHero.tsx` ; accent or vs bleu sur `EventCommandCenter`.
- **Accueil** : pill Invités vs Billets selon `activeMotherCard.universe`.

**Écarts**

- **Nav Hub horizontale** : 13 sections identiques pour les deux modes — pas de badge mode, pas de réordonnancement.
- **Modules Hub** (`HubScreenLayout`) : titre « Mother Card · Ops événement » sans rappel INVITER/VENDRE.
- **Accueil** : pas de libellé texte INVITER/VENDRE sur la carte active (seulement la pill Invités/Billets).

**Fichiers clés** : `CreateUniversePicker.tsx`, `CinematicEventHero.tsx`, `EventOsMotherCardItem.tsx`, `EventOsHubSectionNav.tsx`.

---

### 2. Vocabulaire par écran

**Aligné métier**

| Zone | INVITER | VENDRE |
|------|---------|--------|
| Création participants | « Qui participe ? », rôles invités | « Billetterie », prix, stock, estimation |
| Checklist Hub | Distribuer invitations | Distribuer billets |
| Timeline Hub | Configurer accès / Distribuer | Activer billets / Vendre |
| Module dédié | `invitations.tsx` | `billets.tsx` |
| Wallet module | Bloc Invitations (accès) | Bloc Billets + billetterie |

**Fuites de vocabulaire**

| Fichier | Problème |
|---------|----------|
| `EventOsMotherCardItem.tsx` | Grille fixe : Invités · Billets · Scans · Revenus sur **toutes** les cartes |
| `HubKpiGrid.tsx` | 6 KPI identiques : Participants, Invitations, Billets, Scans, Partenaires, Revenus |
| `accueil.tsx` | Pill « Revenus » affichée aussi pour MC INVITER |
| `wallet.tsx` (route Hub) | Titre écran toujours « Revenus » même en INVITER (contenu invitations OK en dessous) |
| `event-hub-os.ts` | Étape timeline « Revenus » pour les deux univers |
| `mother-card.ts` | Groupe Suivre : entrée « Revenus » pour INVITER et VENDRE |

---

### 3. CTA différents selon le mode

**PASS** — logique centralisée et cohérente :

- `resolveNextBestAction()` : « Suivre les accès » (inviter) vs « Voir les ventes » (vendre).
- `computeEventReadiness()` : checklist différenciée (invitations vs billets, distribuer vs vendre).
- `buildEventTimeline()` : libellés et routes par univers.
- `HubModePanel` : items filtrés via `modeRoutesForPhase()` — pas d’invitations en draft VENDRE inversement structuré.
- Distribution hero Hub : « Distribution accès » vs « Billetterie » (`evenements/[id]/index.tsx`).

---

### 4. Hub adaptatif

**Partiellement implémenté**

| Couche | Adaptatif ? | Détail |
|--------|-------------|--------|
| `hubGroupsForUniverse()` | ✅ | Créer → Invitations **ou** Billets |
| `HubModePanel` | ✅ | Routes phase × univers |
| `EventChecklistPanel` | ✅ | Items readiness par mode |
| `EventOsHubSectionNav` | ❌ | `EVENT_OS_HUB_SECTIONS` statique — Invitations **et** Billets toujours visibles |
| Ordre prioritaire mission | ❌ | Spec : Invitations/Participants/Scanner (inviter) vs Billets/Ventes/Revenus (vendre) — non appliqué à la nav |

**Fichier bloquant** : `lib/event-os-hub-sections.ts` — aucune variante `hubSectionsForUniverse()`.

---

### 5. Statistiques par mode

**Partiel**

- `SmartDistributionPanel` reçoit `universe` — messages de partage adaptés (`smart-distribution-engine.ts`).
- `event-health-engine.ts` : recommandation billetterie **uniquement** si `!isInviter`.
- `statistiques.tsx` :
  - `HubKpiGrid` : grille identique (invitations + billets + revenus).
  - Bloc « Revenus » affiché dès que `hub.finance` existe — **sans filtre inviter/vendre**.

**Attendu INVITER** : participants, confirmations, présences, scans — pas de colonne billets ni revenus par défaut.  
**Attendu VENDRE** : billets vendus, CA, commissions — pas de funnel invitations.

---

### 6. Revenus — pertinence

| Contexte | INVITER | Comportement actuel |
|----------|---------|---------------------|
| Wallet Hub (`wallet.tsx`) | Accès / invitations en tête | Titre « Revenus » + KPI grid avec Revenus |
| Statistiques | Bilan présences | Bloc Revenus si finance chargée |
| Liste MC | — | Colonne Revenus (souvent « — ») |
| Accueil focus | — | Pill Revenus |
| Timeline Hub | Clôturer | Étape « Revenus » présente |
| Groupe Suivre (`mother-card.ts`) | Scanner / stats | Entrée « Revenus » |

**Note** : commissions partenaires peuvent exister en INVITER — mais le libellé « Revenus » / « billetterie » ne doit pas dominer le parcours gratuit.

---

### 7. Écrans INVITER — absence de billetterie

**PASS sur le cœur métier**

- Flux création INVITER : pas de prix, panier, checkout.
- Module `invitations.tsx` : vocabulaire distribution / utilisées / en attente.
- Health engine : pas de push billetterie si `isInviter`.

**PARTIAL — fuites UI**

- Nav Hub : chip « Billets » cliquable sur event INVITER.
- `HubKpiGrid` / liste MC : colonne « Billets » visible (valeur 0 ou —).
- Pas de garde-route empêchant `/(tabs)/evenements/[id]/billets` sur univers inviter.

---

### 8. Écrans VENDRE — absence de RSVP / invitations

**PASS sur le module principal**

- `billets.tsx` : ventes, types, encaissements — aucune mention RSVP confirmée.

**PARTIAL — fuites navigation**

- Nav Hub : chip « Invitations » accessible sur event VENDRE.
- Route `invitations.tsx` ne redirige pas si `universe === 'vendre'`.
- `HubKpiGrid` affiche « Invitations » pour tous les events.

---

## Cartographie des parcours (état actuel)

### INVITER — chaîne produit

```
Création (universe → … → publish)
  → Mother Card [badge INVITER]
  → Hub hero [badge + accent or]
  → Checklist : accès → équipe → distribuer invitations → scanner
  → Module invitations ✅
  → Scanner Jour J ✅
  → Statistiques ⚠️ (KPI mixtes + revenus)
```

### VENDRE — chaîne produit

```
Création (universe → billetterie → … → publish)
  → Mother Card [badge VENDRE]
  → Hub hero [badge + accent bleu]
  → Checklist : billets → équipe → distribuer billets → scanner
  → Module billets ✅
  → Wallet / revenus ✅
  → Statistiques ⚠️ (KPI mixtes)
```

---

## Matrice forces / écarts

| Zone | Force | Écart prioritaire |
|------|-------|-------------------|
| Création | Choix INVITER/VENDRE en tête | — |
| Liste MC | Badge + couleur | Stats grid 4 colonnes identiques |
| Hub aperçu | Hero, CTA, checklist, mode panel | Section nav statique |
| Modules | Routes séparées invitations / billets | Nav expose les deux routes |
| Stats | Distribution + health par mode | HubKpiGrid + bloc Revenus universels |
| Revenus | Wallet contenu adapté | Titres et KPI revenus en INVITER |

---

## Corrections recommandées (avant branchement final)

Priorité **P0** — distinction claire :

1. **`hubSectionsForUniverse(universe)`** dans `event-os-hub-sections.ts`  
   - INVITER : masquer `tickets`, réordonner Invitations → Participants → Scanner en tête.  
   - VENDRE : masquer `invitations`, prioriser Billets → Revenus → Scanner.

2. **`EventOsHubSectionNav`** — accepter prop `universe` et consommer sections filtrées.

3. **`EventOsMotherCardItem`** — stats mode-aware :  
   - INVITER : Invités · Confirmations · Scans · (optionnel Partenaires)  
   - VENDRE : Billets · Ventes · Scans · Revenus

4. **`HubKpiGrid`** — accepter `universe` ; filtrer clés KPI.

5. **`statistiques.tsx`** — masquer bloc Revenus si `universe === 'inviter'` (sauf finance partenaire explicite).

6. **Garde-routes** — `invitations.tsx` redirect si vendre ; `billets.tsx` redirect si inviter.

Priorité **P1** — polish :

7. Renommer titre wallet Hub INVITER : « Accès & présences » au lieu de « Revenus ».  
8. Timeline INVITER : remplacer étape « Revenus » par « Bilan présences » ou « Clôturer ».  
9. `mother-card.ts` groupe Suivre : INVITER → « Statistiques » avant « Revenus » ; libellé revenus secondaire.  
10. Accueil : badge texte INVITER/VENDRE sur carte active ; masquer pill Revenus en inviter.

---

## Verdict final

### **PARTIAL — parcours distincts en logique, pas encore en surface UI**

| Critère mission | Statut |
|-----------------|--------|
| Deux univers identifiables à la création | ✅ |
| Mother Card partagée, mode persisté | ✅ |
| CTA / checklist / timeline différenciés | ✅ |
| Modules métier séparés (invitations vs billets) | ✅ |
| Hub nav adaptatif par mode | ❌ |
| Vocabulaire exclusif par mode (KPI, stats, liste) | ❌ |
| Revenus uniquement quand pertinents | ❌ |
| Zéro fuite billetterie en INVITER (nav + KPI) | ❌ |
| Zéro fuite invitations en VENDRE (nav) | ❌ |

**Conclusion** : La **logique métier** (`event-hub-os`, `event-readiness`, `hubGroupsForUniverse`, modules dédiés) respecte la séparation INVITER / VENDRE. La **couche Event OS** (nav Hub, grilles stats, titres revenus) **homogénéise encore les deux parcours** — un utilisateur peut voir « Billets » sur une Mother Card INVITER ou « Invitations » sur une MC VENDRE sans quitter le Hub.

> **PASS** réservé après P0 : nav Hub filtrée, KPI mode-aware, garde-routes modules, revenus masqués en INVITER hors cas partenaires.

---

## Fichiers audités

| Fichier | Rôle audit |
|---------|------------|
| `apps/mobile/app/(tabs)/evenements/create/universe.tsx` | Entrée parcours |
| `apps/mobile/components/create/CreateUniversePicker.tsx` | Choix INVITER/VENDRE |
| `apps/mobile/app/(tabs)/evenements/create/participants.tsx` | Vocabulaire création |
| `apps/mobile/components/eventos/EventOsMotherCardItem.tsx` | Liste MC |
| `apps/mobile/app/(tabs)/accueil.tsx` | Dashboard focus |
| `apps/mobile/app/(tabs)/evenements/[id]/index.tsx` | Hub aperçu |
| `apps/mobile/lib/event-os-hub-sections.ts` | Nav sections |
| `apps/mobile/components/eventos/EventOsHubSectionNav.tsx` | Nav UI |
| `apps/mobile/lib/mother-card.ts` | Groupes hub |
| `apps/mobile/lib/event-hub-os.ts` | CTA, timeline, mode routes |
| `apps/mobile/lib/event-readiness.ts` | Checklist |
| `apps/mobile/components/event-hub/HubModePanel.tsx` | Modules phase |
| `apps/mobile/app/(tabs)/evenements/[id]/invitations.tsx` | Module INVITER |
| `apps/mobile/app/(tabs)/evenements/[id]/billets.tsx` | Module VENDRE |
| `apps/mobile/app/(tabs)/evenements/[id]/wallet.tsx` | Revenus / accès |
| `apps/mobile/app/(tabs)/evenements/[id]/statistiques.tsx` | Analytics |
| `apps/mobile/components/experience-hub/HubKpiGrid.tsx` | KPI hub |
| `apps/mobile/lib/event-health-engine.ts` | Santé event |
| `apps/mobile/components/experience-hub/CinematicEventHero.tsx` | Badge mode Hub |

---

## Prochaine étape suggérée

Implémenter le lot **P0** (6 items), relancer `npm run typecheck`, valider manuellement :

1. Créer une MC INVITER → Hub ne montre pas Billets en nav.  
2. Créer une MC VENDRE → Hub ne montre pas Invitations en nav.  
3. Statistiques INVITER → pas de bloc Revenus par défaut.  
4. Liste MC → colonnes stats cohérentes avec le badge INVITER/VENDRE.

Puis mettre à jour ce document avec verdict **PASS**.
