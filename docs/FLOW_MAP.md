# FLOW MAP — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Cartographier écrans · transitions · boutons · destinations · identifier écrans morts et pertes de contexte.

---

## Architecture navigation

```
Root
├── auth/ (enter · verify · password)
├── public/ (landing · pass · ticket · scanner · team · partner · profile)
└── (tabs)/
    ├── accueil
    ├── evenements/ (+ create/* · [id]/*)
    ├── scanner (hidden tab)
    ├── wallet/ (+ [id] · history)
    ├── finance/ (organizer)
    └── compte/ (identite · activite · profil-public · preferences · securite)
```

---

## Tab bar (organisateur)

| Tab | Écran racine | Reset behavior |
|-----|--------------|----------------|
| Accueil | `accueil.tsx` | Standard |
| Événements | `evenements/index.tsx` | Reset to index on tap |
| Scanner | `scanner.tsx` | Role-gated |
| Wallet | `wallet/index.tsx` | Standard |
| Finance | `finance/index.tsx` | Reset to index on tap |
| Compte | `compte/index.tsx` | Standard |

Source : `BottomNav.tsx` + `RoleContext` navigation config.

---

## Flow création → publication

```mermaid
flowchart LR
  A[accueil / evenements] --> B[create/category]
  B --> C[create/info]
  C --> D[create/location]
  D --> E[create/publish]
  E --> F[MotherCardPublishReveal]
  F --> G[hub id]
  F --> H[accueil]
  F --> I[invitations/billets]
  F --> J[scanner]
```

---

## Hub modules ([id]/*)

| Route | Depuis hub | Retour |
|-------|------------|--------|
| index | — | tabs |
| invitations | Créer | HubMotherCardNav |
| billets | Créer | HubMotherCardNav |
| studio | Créer | HubMotherCardNav |
| participants | Gérer | HubMotherCardNav |
| badges | Gérer | HubMotherCardNav |
| pass-digitaux | Gérer | HubMotherCardNav |
| equipe | Gérer | HubMotherCardNav |
| scanner-share | Gérer | HubMotherCardNav |
| parametres | Gérer | HubMotherCardNav |
| wallet | Suivre | HubMotherCardNav |
| statistiques | Suivre | HubMotherCardNav |
| partenaires | Suivre | HubMotherCardNav |

Navigation shell : `HubScreenLayout` + `MotherCardHubNav`.

---

## Issues identifiées

| Type | Écran / transition | Détail | Sévérité |
|------|-------------------|--------|----------|
| Perte contexte | ~~Publish → Accueil vide~~ | Corrigé 8.7 refetch | ✅ Résolu |
| Redirection | create/publish draft incomplet | → retour étape manquante | OK |
| Écran mort | studio sans variantes | Empty + retour hub | OK guidé |
| Retour inutile | public/* sans compte | Back link public | OK |
| Navigation | Hub revenus vs tab Finance | Deux entrées revenus | **PARTIAL** |
| Placeholder | Téléchargement HD studio | Alert « Creative Engine » | **PARTIAL** |

---

## Boutons critiques audités

| Bouton | Destination | OK ? |
|--------|-------------|------|
| Piloter mon événement | hub/[eventId] | ✅ |
| Voir mes Mother Cards | accueil | ✅ |
| Nouvelle Mother Card | create flow | ✅ |
| Distribuer (participants) | invitations/billets | ✅ |
| Ouvrir le studio (badges) | studio | ✅ |
| Hub action suivante | contextuel resolveEventAction | ✅ |

---

## Verdict Phase 8.7

**PARTIAL** — Cartographie complète. Aucun écran mort non guidé. Friction résiduelle : double entrée revenus (hub wallet vs finance tab) et messages Creative Engine non actionnables.
