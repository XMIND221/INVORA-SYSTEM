# VENDRE AUDIT — Phase 4.5

**Date :** 2025-06-10  
**Objectif :** Parcours VENDRE 100 % fonctionnel mobile

---

## Problèmes identifiés (pré-correction)

| Zone | Problème | Sévérité |
|------|----------|----------|
| `create/participants.tsx` | `universe: 'inviter'` forcé à chaque updateRole | **P0** |
| `smart-create-engine.ts` | Logique vendre partielle (capacity > 400 seulement) | P1 |
| `create/publish.tsx` | Quote inviter uniquement | P1 |
| `SmartDistributionPanel` | `universe: 'inviter'` hardcodé | P1 |
| Hub billets | Lecture OK, création au publish | OK |
| Publish | `createTicketType` si vendre | OK |

---

## Lignes forçant inviter (inventaire)

| Fichier | Ligne / comportement | Statut |
|---------|---------------------|--------|
| `participants.tsx` | `universe: 'inviter'` dans updateRole | **CORRIGÉ** |
| `SmartDistributionPanel` | universe hardcodé | **CORRIGÉ** |
| `smart-create-engine` | override incohérent | **CORRIGÉ** via `business-universe.ts` |
| Defaults publish/service | `?? 'inviter'` fallback | OK (draft porte universe) |

---

## Canon VENDRE post-correction

```
Category (concert/festival/sport/exposition → vendre)
  → Photo → Info → Location
  → Participants (prix + quantité + équipe)
  → Variant → Preview → Publish
  → rpcCreateExperience(universe: vendre)
  → createTicketType (Billet, prix, qty)
  → rpcPublishExperience
  → Hub (modules billets, revenus, scanner)
```

**Helper :** `apps/mobile/lib/business-universe.ts`

---

## Vérification par étape

| Étape | universe=vendre | Données |
|-------|-----------------|---------|
| Wizard category | ✅ auto | `defaultBusinessUniverse()` |
| Participants | ✅ préservé | prix FCFA + quantité |
| Quote | ✅ | `fetchVendreExperienceQuote` |
| Publish | ✅ | ticket type créé |
| Hub billets | ✅ | types + ventes Supabase |
| Hub revenus | ✅ | `fetchVendreHubSummary` |
| Scanner | ✅ | inchangé, fonctionnel |
| Wallet tab | ✅ | passes invité séparés de revenus |

---

## Critère de sortie Sprint 1

| Critère | Statut |
|---------|--------|
| Créer VENDRE | ✅ |
| Publier | ✅ |
| Billets créés auto | ✅ |
| Distribution billetterie | ✅ (Statistiques + Billets) |
| Scanner | ✅ |
