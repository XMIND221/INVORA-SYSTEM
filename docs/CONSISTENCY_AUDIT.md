# CONSISTENCY AUDIT — Phase 5

**Date :** 2025-06-10

---

## Langage visuel unifié

| Élément | Canon | Fichiers |
|---------|-------|----------|
| Carte expérience | `ExperienceHeroCard` | accueil, evenements |
| Empty guidé | `GuidedEmptyState` | wallet, evenements |
| Hub navigation | `HubGroupedPortal` + `HubCompactHeader` | hub index, modules |
| Mother Card label | « MOTHER CARD » eyebrow | hero cards, create, hub |
| Prochaine action | `resolveEventAction` + CTA | hub, hero card |
| Compte | Menu 5 sections | compte/* |
| Wallet sections | Mes accès · Revenus · Commissions | wallet canon Phase 4.5 |

---

## Espacements

- `spacing.md` entre sections principales
- `radius.lg` cartes hero
- `fonts.serif` titres Mother Card
- `10px uppercase` labels sections (hub, wallet)

---

## Boutons

- CTA principal : `CtaButton` default
- Secondaire : `variant="secondary"`
- Tertiaire : `variant="ghost"`

---

## Animations

- `FadeInView` sur listes cartes (stagger 40–60ms)
- Pas de nouvelle animation system (réutilisation Phase 13)

---

## Écarts restants (P2)

| Zone | Écart |
|------|-------|
| Hub tables | HubDataTable générique |
| Finance screens | Tokens partiels |
| Scanner dashboard | Densité élevée |
| Team hub | Layout dense |

---

## Score cohérence

| Avant P5 | Après P5 |
|----------|----------|
| 5/10 | **7.5/10** |

Mother Card visible sur : Accueil · Liste · Hub · Create · Hero card.
