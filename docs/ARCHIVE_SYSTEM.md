# ARCHIVE SYSTEM — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Cycle de vie événement · listes · UX lecture seule

---

## Cycle de vie produit

| État produit | Statuts techniques | Comportement |
|--------------|-------------------|--------------|
| **Brouillon** | `draft`, `scheduled` | Non visible publiquement, édition libre |
| **Publié** | `published`, `live` | Actif, distribution et scans possibles |
| **Terminé** | `ended`, `cancelled` | Consultation et stats, pas de nouvelle distribution |
| **Archivé** | `archived` | Retiré des listes principales |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/archive-system.ts` | `resolveArchiveLifecycle`, `isEventReadOnly`, `shouldHideFromMainList` |
| `apps/mobile/lib/experience-filters.ts` | Filtre `all` exclut archivés ; filtre `archived` dédié |
| `apps/mobile/app/(tabs)/evenements/[id]/parametres.tsx` | Action « Archiver l'expérience » → RPC `archive_experience` |
| `apps/mobile/app/(tabs)/evenements/[id]/index.tsx` | Bandeau lecture seule si terminé/archivé |
| `apps/mobile/lib/smart-hub-engine.ts` | Phase `closed` pour ended/archived/cancelled |

### API

```typescript
resolveArchiveLifecycle(status: EventStatus): ArchiveLifecycle
isEventReadOnly(event): boolean  // archived | ended | cancelled
shouldHideFromMainList(event): boolean  // archived only
archiveLifecycleHint(lifecycle): string
```

---

## Règles UX

1. **Listes principales** (`filter === 'all'`) — les événements `archived` sont masqués.
2. **Filtre Archivées** — accès explicite aux événements archivés.
3. **Hub terminé/archivé** — `ContextTip` informe : consultation uniquement.
4. **Notifications** — événements archivés exclus du feed (`notifications-feed.ts`).

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| CTAs hub non tous désactivés en read-only | Distribution possible visuellement |
| Pas de désarchivage UI | Archivage définitif côté UX |
| Web parity archive filters | À vérifier sur hub web |

---

## Critères PASS

- [x] 4 états lifecycle documentés
- [x] Archivés masqués de la liste « Toutes »
- [x] RPC archivage existante
- [x] Indication lecture seule sur hub
- [ ] Désactivation CTAs write sur tous les modules hub
- [ ] Désarchivage organisateur

**Statut domaine : PARTIAL**
