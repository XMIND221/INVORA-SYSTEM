# GLOBAL SEARCH — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Recherche universelle organisateur · mobile

---

## Entités recherchables

| Kind | Label | Index actuel |
|------|-------|--------------|
| `event` | Événement | Titre, lieu, dateLabel |
| `guest` | Invité | *Placeholder — index vide* |
| `ticket` | Billet | Événements VENDRE + mot-clé « billet » |
| `team` | Équipe | *Placeholder — dérivé événement* |
| `partner` | Partenaire | *Placeholder — dérivé événement* |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/global-search.ts` | Index, scoring, `searchGlobal()` |
| `apps/mobile/components/search/GlobalSearchModal.tsx` | Modal recherche |
| `apps/mobile/app/(tabs)/accueil.tsx` | Icône loupe header → ouvre modal |

### API

```typescript
buildSearchIndex(events): SearchIndex
searchGlobal(index, query, limit?): GlobalSearchResult[]
globalSearchKindLabel(kind): string
```

Scoring : exact match 100, prefix 80, contains 50.

---

## UX

- Minimum 2 caractères pour lancer la recherche
- Résultats groupés par kind avec sous-titre contextuel
- Tap → navigation hub (`/(tabs)/evenements/{id}/…`)
- Modal plein écran semi-transparent, fermeture tap backdrop

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| Invités non indexés (pas de prefetch liste guests) | Recherche invité par nom impossible |
| Équipe / partenaire : pas de données dénormalisées | Résultats limités aux événements |
| Pas de recherche cross-wallet participant | Organisateur only |
| Pas de recherche serveur (full-text) | Limité au cache client |

---

## Critères PASS

- [x] Modal recherche accessible depuis Accueil
- [x] Recherche événements performante (client)
- [x] Navigation directe vers résultat
- [ ] Index invités peuplé (RPC guests list)
- [ ] Recherche équipe / partenaire nominative
- [ ] Endpoint search serveur pour gros volumes

**Statut domaine : PARTIAL**
