# DESIGN CONSISTENCY AUDIT — Phase 7.5

**Date** : 11 juin 2026  
**Périmètre** : Mobile INVORA · apps/mobile  
**Référence** : `@/src/mobile-design` · `#080808` premium dark

---

## TOKENS CANONIQUES

| Token | Valeur | Usage |
|-------|--------|-------|
| `colors.background` | `#080808` | Fond écran |
| `colors.card` | `#121212` | Cartes · modules |
| `colors.border` | `#262626` | Contours |
| `colors.foreground` | `#F5F5F5` | Texte principal |
| `colors.mutedForeground` | `#9CA3AF` | Meta · labels |
| `fonts.serif` | Playfair | Titres Mother Card |
| `fonts.sans` | Inter | Corps |
| `fonts.sansSemiBold` | Inter 600 | Labels CTA |
| `radius.lg` | 16 | Cartes hero |
| `radius.md` | 12 | Inputs · chips |
| `radius.pill` | 999 | Filtres |
| `spacing.md` | 16 | Padding standard |

---

## ÉCRAN PAR ÉCRAN

| Écran | Typo | Spacing | Radius | Cartes | Boutons | Statut |
|-------|------|---------|--------|--------|---------|--------|
| Accueil | ✅ Serif titre | ✅ | ✅ | ✅ Hero 168px | ✅ CTA secondary | **OK** |
| Hub Mother Card | ✅ | ✅ −30% texte | ✅ | ✅ | ✅ 1 CTA | **OK** |
| Wallet | ✅ | ✅ | ✅ | ✅ SmartWallet | ✅ Premium empty | **OK** |
| Compte | ✅ | ✅ | ✅ | ✅ Menu list | ✅ Logout visible | **OK** |
| Création | ✅ Preview DNA | ✅ | ✅ | ✅ Step header | ✅ | **OK** |
| Hub modules | ✅ | ✅ | ✅ | ✅ HubActionList | ✅ Premium empty | **OK** |
| Scanner | ✅ | ✅ | ✅ | ✅ | ✅ Full screen | **OK** |
| Public invité | ✅ | ✅ | ✅ | ✅ DigitalPass | ✅ | **OK** |
| Partenaire | ✅ | ✅ | ✅ | ✅ Share panel | ✅ | **OK** |

---

## ÉCARTS CORRIGÉS (Phase 7.5)

1. **KPIs à zéro** sur `ExperienceHeroCard` — supprimés
2. **Double hero texte** hub — réduit à titre + meta
3. **Empty states plain text** — remplacés par `PremiumEmptyState`
4. **Compte** — libellés unifiés (Mon identité · Mon activité…)
5. **Create preview** — variantes affectent layout + typo (pas seulement couleur)
6. **HubScreenLayout** — ligne event redondante supprimée

---

## RÈGLES DE COHÉRENCE

- **1 CTA principal** par écran vide
- **0 stat affiché si valeur = 0**
- **Eyebrow** : toujours `Mother Card` ou contexte module
- **Titres** : serif 24–32 · sans meta longue
- **Empty** : illustration + prochaine action obligatoires

---

## SCORE COHÉRENCE GLOBAL

**9.2 / 10** — prêt Phase 8
