# SMART HUB SYSTEM — Phase 8.98

**Date** : 11 juin 2026  
**Mission** : Transformer le Hub en assistant opérationnel — **une seule** prochaine action principale.

---

## Problème résolu

**Avant** : 13 modules visibles + timeline + checklist + grille mode panel + CTA générique.  
**Après** : Profil événement + Smart Hub (1 CTA + 2 liens max).

---

## Architecture

```
computeSmartHubState(input)
        ↓
SmartHubPanel (UI)
        ↓
handlePrimaryAction → route métier ou tab Scanner
```

| Fichier | Rôle |
|---------|------|
| `lib/smart-hub-engine.ts` | Détection étape courante, CTA, progression |
| `lib/mode-operating-system.ts` | Définitions étapes INVITER (7) / VENDRE (8) |
| `components/event-hub/SmartHubPanel.tsx` | Rendu assistant |
| `app/(tabs)/evenements/[id]/index.tsx` | Hub épuré |

---

## Règles Smart Hub

1. **Un seul CTA principal** — libellé = action métier (`Créer les accès`, `Distribuer`, `Commencer le scan`…)
2. **Max 2 liens contextuels** — routes de l'étape courante uniquement
3. **Progression** — % étapes complétées + strip visuelle (dots)
4. **Mode visible** — badge INVITER/VENDRE + « Étape X sur N »
5. **Jour J** — CTA unique → Scanner live (tab)
6. **Blocage** — message d'alerte si `event-hub-os` détecte un blocker

---

## Détection d'étape

Données hub réelles (pas de mock) :
- `event.metrics`, `inviter.*`, `vendre.*`, `scanner.*`, `teamStaff`
- Phase calendaire : `detectEventHubPhase()` — draft / preparation / event_day / post_event

Priorité phase :
- `event_day` → force étape Jour J
- `post_event` → force Clôture

---

## Exemples CTA

| Contexte | CTA |
|----------|-----|
| INVITER, accès non configurés | Créer les accès |
| INVITER, invitations non envoyées | Distribuer |
| VENDRE, billets non créés | Créer les billets |
| VENDRE, ventes actives | Voir les ventes |
| Jour J | Commencer le scan |
| Après event | Voir le bilan |

---

## Nav modules (sous-écrans)

`hubSectionsForUniverse(universe)` — ordre et filtrage par mode.  
Hub aperçu **sans** nav horizontale ; nav présente sur modules individuels via `HubScreenLayout`.

---

## Non-objectifs (respect mission)

- ❌ Marketplace
- ❌ Réseau social
- ❌ Gamification / badges product
