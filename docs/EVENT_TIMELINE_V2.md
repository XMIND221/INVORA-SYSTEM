# EVENT TIMELINE V2 — Phase 8.95

**Date** : 11 juin 2026  
**Objectif** : Visualiser avant / pendant / après — terminé, manquant, suivant.

---

## Structure

| Phase timeline | Étapes |
|----------------|--------|
| **Avant** | Publier · Configurer accès · Équipe · Distribuer |
| **Pendant** | Scanner · Entrées live |
| **Après** | Revenus · Clôturer |

Chaque étape a un statut :

- **done** — checkmark, texte barré
- **current** — point actif, gras
- **upcoming** — contour gris

---

## Logique

`buildEventTimeline()` dans `lib/event-hub-os.ts` :

- Croise phase Hub (`detectEventHubPhase`) + checklist readiness + métriques scanner
- L'étape **current** suit la phase active (ex. Jour J → `scan` ou `monitor`)
- Pas de nouveau backend — données `inviter`, `vendre`, `scanner`, `teamStaff`

---

## Composant

`components/event-hub/EventTimelineV2.tsx` — affiché sous le Command Center sur `evenements/[id]/index.tsx`.

---

## Verdict Phase 8.95

**PASS** — Timeline 3 phases visible, état dynamique cohérent avec readiness.
