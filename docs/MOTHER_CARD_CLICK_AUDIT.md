# MOTHER CARD CLICK AUDIT — Phase 8.9

**Date** : 11 juin 2026  
**Critère** : 100 % des cartes événement ouvrent le Hub `/(tabs)/evenements/[id]`

---

## Matrice audit

| Surface | Composant | Destination | Statut |
|---------|-----------|-------------|--------|
| **Accueil** | `ExperienceHeroCard` principale | `openMotherCardHub(id)` | ✅ PASS |
| **Accueil** | `MotherCardStrip` récente | Hub canonique | ✅ PASS |
| **Accueil** | Strips 8+ filtres | Hub canonique | ✅ PASS |
| **Mes expériences** | `ExperienceHeroCard` | `openMotherCardHub(id)` | ✅ PASS |
| **Wallet** | `MotherCardStrip` (organisateur) | Hub canonique | ✅ PASS |
| **Compte** | `MotherCardStrip` | `/(tabs)/compte/identite` | ✅ **Identité** (pas événement) |
| **Profil public** | `MotherCardStrip` | Aucun (identité publique) | ✅ **N/A** |

---

## Helper canonique

**Fichier** : `lib/mother-card-hub.ts`

```typescript
openMotherCardHub(router, eventId) → /(tabs)/evenements/[id]
```

Toutes les cartes **événement** utilisent ce helper.

---

## Corrections P0

| Problème | Correction |
|----------|------------|
| Routes dispersées `router.push(...)` | Centralisation `openMotherCardHub` |
| Wallet strip → hub | ✅ Confirmé + multi-MC |
| Cartes sans action | Aucune carte événement décorative |

---

## Exclusions légitimes

- **Compte** : strip identité utilisateur → écran Identité INVORA (repositionnement 8.9)
- **Profil public** : carte identité partageable · pas de hub événement associé

---

## Verdict Phase 8.9

**PASS** — 100 % des Mother Cards **événement** ouvrent le Hub canonique.
