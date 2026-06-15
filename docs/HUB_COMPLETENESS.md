# HUB COMPLETENESS — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Chaque Mother Card ouvre un hub complet — aucune section vide, placeholder ou redirection étrange.

---

## Sections requises vs implémentation

Source navigation : `lib/mother-card.ts` → `hubGroupsForUniverse()`

| Section audit | Route hub | Groupe | Écran | Statut |
|---------------|-----------|--------|-------|--------|
| Invitations | `invitations` | Créer (inviter) | `HubScreenLayout` + stats + distribution | ✅ PASS |
| Billets | `billets` | Créer (vendre) | Idem mode vendre | ✅ PASS |
| Badges | `badges` | Gérer | Stats + par mission + CTA équipe/studio | ✅ PASS |
| Pass digitaux | `pass-digitaux` | Gérer | Liste passes invités | ✅ PASS |
| Participants | `participants` | Gérer | Effectifs par rôle + CTA distribution | ✅ PASS |
| Équipe | `equipe` | Gérer | Missions staff + invitations équipe | ✅ PASS |
| Scanner | `scanner-share` | Gérer | Partage accès scanner terrain | ✅ PASS |
| Partenaires | `partenaires` | Suivre | Commissions + campagnes | ✅ PASS |
| Revenus | `wallet` | Suivre | Wallet événement (encaissements) | ✅ PASS |
| Statistiques | `statistiques` | Suivre | Analytics hub | ✅ PASS |
| Supports | `studio` | Créer | Studio créatif · variantes + kit HD | ✅ PASS |
| Paramètres | `parametres` | Gérer | Réglages Mother Card | ✅ PASS (ajout 8.7) |

**Correctif 8.7** : ajout explicite de **Badges**, **Pass digitaux** et **Paramètres** dans le groupe « Gérer » (auparavant absents du portail groupé).

---

## Hub principal (`evenements/[id]/index.tsx`)

| Élément | Rôle | Statut |
|---------|------|--------|
| `CinematicEventHero` | Où suis-je + statut | ✅ |
| `DistributionProgress` | Progression distribution / billetterie | ✅ |
| `TrustActivityStrip` | Activité récente | ✅ |
| `HubGroupedPortal` | Navigation 3 groupes | ✅ |
| CTA action suivante | Prochaine étape logique | ✅ |

---

## États vides — comportement attendu

Chaque module hub utilise `HubScreenLayout` + `EMPTY_PRESETS` ou CTA guidé :

| Module | État 0 données | Action |
|--------|----------------|--------|
| Participants | Preset participants | → invitations/billets |
| Badges | « Aucun badge » | → équipe |
| Invitations | Preset invitations | → créer accès |
| Studio | « Studio en préparation » | → retour hub |
| Partenaires | Empty guidé | → inviter partenaire |

**Règle** : état vide ≠ écran mort — toujours un CTA.

---

## Redirections vérifiées

| Depuis | Vers | Cohérent ? |
|--------|------|------------|
| Hub CTA « distribution » | invitations / billets | ✅ |
| Hub CTA scanner | `/(tabs)/scanner` | ✅ |
| Badges empty | equipe | ✅ |
| Participants empty | invitations / billets | ✅ |
| Event introuvable | liste événements | ✅ |

---

## Gaps résiduels

| Gap | Détail | Verdict |
|-----|--------|---------|
| Stats vides avant 1ère distribution | Normal — empty avec message | Acceptable |
| Studio sans variantes (draft) | Empty + retour hub | Acceptable |

---

## Verdict Phase 8.7

**PASS** — Les 12 sections auditées sont routées, implémentées et guidées. Aucune redirection étrange identifiée.
