# EVENT PROFILE SYSTEM — Phase 8.98

**Date** : 11 juin 2026  
**Concept** : La Mother Card = **profil événement** opérationnel, plus un panneau admin.

---

## Structure profil (Hub aperçu)

```
┌─────────────────────────────────────┐
│  HERO — Image, Titre, Date, Lieu  │
│  Badge INVITER / VENDRE             │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│  SMART HUB                          │
│  · Mode + Étape X sur N             │
│  · Titre étape courante             │
│  · Progression parcours %           │
│  · UNE prochaine action (CTA)       │
│  · Max 2 liens contextuels          │
└─────────────────────────────────────┘
│  Lien discret → Paramètres avancés  │
└─────────────────────────────────────┘
```

**Composants** :
- `CinematicEventHero` — identité visuelle
- `SmartHubPanel` — assistant opérationnel

---

## Supprimé du Hub principal (Phase 8.98)

| Ancien | Raison |
|--------|--------|
| Nav 13 sections horizontale | Surcharge cognitive |
| `HubModePanel` (grille modules) | 12 actions simultanées |
| `EventTimelineV2` complète | Remplacée par strip 7/8 dots |
| `EventChecklistPanel` parallèle | Fusionné dans Smart Hub |
| CTA générique « Ouvrir le Hub » | Remplacé par action métier |

---

## Modules avancés

Accès via :
- Lien « Paramètres & modules avancés » sur Hub
- Nav filtrée par mode sur **sous-écrans** (`HubScreenLayout` + `EventOsHubSectionNav`)

---

## Liste Mother Cards

`EventOsMotherCardItem` — badge INVITER/VENDRE + stats **mode-aware** :
- INVITER : Invités, Entrées, Accès, Confirmés
- VENDRE : Billets, Entrées, Ventes, Revenus

---

## Accueil (focus MC active)

- Pills adaptées au mode
- CTA « Ouvrir le Hub » → profil événement Smart Hub
- Pas de pill Revenus en INVITER

---

## Fichiers

- `app/(tabs)/evenements/[id]/index.tsx`
- `components/event-hub/SmartHubPanel.tsx`
- `components/experience-hub/CinematicEventHero.tsx`
- `components/eventos/EventOsMotherCardItem.tsx`
