# EVENT CHECKLIST — Phase 8.9

**Date** : 11 juin 2026  
**Objectif** : Plus jamais « Et maintenant ? »

---

## Items checklist

| # | Item | Route hub | Done si |
|---|------|-----------|---------|
| 1 | Configurer accès | invitations / billets | `accessesMax > 0` |
| 2 | Ajouter équipe | equipe | `teamStaff > 0` |
| 3 | Distribuer invitations / billets | invitations / billets | sent / sold > 0 |
| 4 | Activer scanner | scanner-share | équipe ou scans |
| 5 | Tester accès | scanner-share | used / validated > 0 |
| 6 | Jour J prêt | statistiques | publié + distribution + scanner |

---

## Comportement UI

**Composant** : `EventChecklistPanel`

- Items cochés : barrés · non cliquables
- Items pending : tap → module hub correspondant
- Compteur « X restants »

---

## Lien CTA principal

Le bouton principal du Hub affiche le **premier item non coché** de la checklist.

---

## Verdict Phase 8.9

**PASS** — Checklist intelligente branchée sur données réelles.
