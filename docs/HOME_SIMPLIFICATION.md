# AUDIT ACCUEIL — HOME SIMPLIFICATION

**Question centrale :** Un nouvel utilisateur comprend-il INVORA en moins de 10 secondes ?

---

## Réponse : **NON** (état actuel)

| État Accueil | Compréhension < 10 s | Raison |
|--------------|----------------------|--------|
| Vide (0 événement) | **OUI** (~8 s) | « Créez votre première Mother Card » + 3 étapes + 1 CTA |
| Peuplé (1+ événement) | **NON** (~25–40 s) | « Mes expériences » + filtres + métriques + jargon hub |

---

## Éléments évalués

| Élément | Visible avant d'être utile ? | Verdict |
|---------|------------------------------|---------|
| **Hero** (`HomeHero`) | Oui — **mais non utilisé** sur accueil peuplé | Élément inutile (code mort UX) |
| **CTA** vide | Non — immédiat | ✅ |
| **CTA** « Nouvelle expérience » (bas liste) | Oui — après scroll | Trop tard si 5+ events |
| **KPIs** par carte (Participants, Revenus, %) | Oui — avant ouverture hub | Surcharge si 1 event |
| **Wallet** (tab) | Tab toujours visible | Utile mais nom confus (accès + finance) |
| **Scanner** (tab) | Caché organisateur | CTAs ailleurs → accès refusé |
| **Commissions** | Pas sur accueil | OK — mais partenaire ne sait pas où aller |
| **Mother Card** | Eyebrow petit sur carte | Faible présence vs titre « Mes expériences » |
| **Recherche + 4 filtres** | Avant première carte | Inutile si 0–2 events |

---

## États Accueil

### Vide — `HomeMotherCardOnboarding`

```
Bonjour, {prénom}
Créez votre première Mother Card
① Créer  ② Distribuer  ③ Contrôler
[Créer ma première Mother Card]
```

**Score : 9/10** — clair, une action, Mother Card nommée.

### Peuplé — liste `ExperienceHeroCard`

```
Bonjour, {prénom}
Mes expériences
« Chaque carte ouvre le hub de votre Mother Card. »
[Recherche] [Toutes|Actives|Brouillons|Terminées]
[MOTHER CARD] Grande carte + 3 métriques + barre progression + prochaine action
…
[Nouvelle expérience]
```

**Score : 6/10** — dense, trois termes (expériences / Mother Card / hub), filtres précoces.

---

## Éléments visibles avant d'être utiles

1. Recherche (0–1 event)
2. Filtres statut (nouvel utilisateur ne connaît pas brouillon/actif)
3. Métriques Revenus/Progression (avant premier invité)
4. Sous-titre « hub » sans visualisation hub
5. Tab « Expériences » dupliquant la même liste

---

## Recommandations (Phase 7)

| Priorité | Action |
|----------|--------|
| P0 | 0–1 event : hero Mother Card unique, pas de filtres |
| P0 | Aligner vocabulaire : « Mes Mother Cards » ou garder expériences partout |
| P1 | Activer `HomeHero` sur accueil 1 event |
| P1 | Fusionner Accueil / Expériences pour organisateur |
| P2 | Métriques collapsées par défaut sur cartes |

---

## Score Accueil

| Métrique | Vide | Peuplé | Moyenne |
|----------|------|--------|---------|
| Compréhension 10 s | 9/10 | 5/10 | **7/10** |
| Charge cognitive | Faible | Élevée | Moyenne |
| Désirabilité | 9/10 | 8/10 | 8.5/10 |
