# HUB CONTEXT ROUTING — Phase 8.95

**Date** : 11 juin 2026  
**Principe** : Aucun organisateur ne sort de l'univers Mother Card pour gérer son événement.

---

## Route canonique Hub

```
/(tabs)/evenements/[id]          → Mother Card OS (Command Center)
/(tabs)/evenements/[id]/[module] → Module sous contexte MC
```

Helper : `openMotherCardHub(router, eventId)` dans `lib/mother-card-hub.ts`.

---

## Modules sous contexte MC

| Module | Route | Header contexte |
|--------|-------|-----------------|
| Invitations | `invitations` | HubScreenLayout + HubCompactHeader |
| Billets | `billets` | idem |
| Pass digitaux | `pass-digitaux` | idem |
| Scanner share | `scanner-share` | idem |
| Participants | `participants` | idem |
| Revenus | `wallet` | idem |
| Partenaires | `partenaires` | idem |
| Statistiques | `statistiques` | idem |
| Équipe | `equipe` | idem |
| Badges | `badges` | idem |
| Supports | `studio` | idem |
| Paramètres | `parametres` | idem |

**12/12 modules** utilisent `HubScreenLayout` avec lien retour « Mother Card ».

---

## Exceptions contrôlées

| Action | Route | Retour |
|--------|-------|--------|
| Scanner live Jour J | `/(tabs)/scanner` | Tab scanner (mission terrain) |
| Publier brouillon | `create/publish` | Flux création → hub post-publish |

Le NBA Jour J ouvre le scanner tab **volontairement** — contrôle accès plein écran.

---

## Navigation interdite (évitée)

- Finance globale sans `eventId` pour actions événement → hub wallet module
- Liste événements comme destination finale après action hub → retour MC header

---

## Verdict Phase 8.95

**PASS** — Tous modules hub conservent contexte Mother Card via HubCompactHeader.
