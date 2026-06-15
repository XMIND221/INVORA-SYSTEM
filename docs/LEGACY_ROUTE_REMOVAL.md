# LEGACY ROUTE REMOVAL — Phase 1A

**Date :** 2025-06-01  
**Objectif :** Supprimer les routes redirect legacy tout en documentant les chemins de migration pour Expo Router, Linking et deep links historiques.

---

## Routes supprimées

| Route legacy | Fichier supprimé | Cible canonique | `_layout` nettoyé |
|--------------|------------------|-----------------|-------------------|
| `/auth/login` | `app/auth/login.tsx` | `/auth/enter` | `auth/_layout.tsx` |
| `/auth/register` | `app/auth/register.tsx` | `/auth/enter` | `auth/_layout.tsx` |
| `/(tabs)/parametres` | `app/(tabs)/parametres.tsx` | `/(tabs)/compte` | `(tabs)/_layout.tsx` |
| `/(tabs)/partenaires` | `app/(tabs)/partenaires.tsx` | `/(tabs)/evenements` | `(tabs)/_layout.tsx` |
| `/(tabs)/evenements/inviter` | `evenements/inviter.tsx` | `/(tabs)/evenements` | `evenements/_layout.tsx` |
| `/(tabs)/evenements/vendre` | `evenements/vendre.tsx` | `/(tabs)/evenements` | `evenements/_layout.tsx` |
| `.../create/access` | `create/access.tsx` | `create/participants` | `create/_layout.tsx` |
| `.../create/config` | `create/config.tsx` | `create/participants` | `create/_layout.tsx` |
| `.../create/recap` | `create/recap.tsx` | `create/publish` | `create/_layout.tsx` |

**Total : 9 fichiers route supprimés · 9 entrées Stack/Tabs retirées**

---

## Vérifications pré-suppression

### Expo Router

- Fichiers route = source de vérité ; suppression = route inexistante dans l'arbre.
- `create/index.tsx` **conservé** (redirect → `category`).
- Routes Hub actives **inchangées** : `evenements/[id]/parametres`, `evenements/[id]/partenaires`.

### Linking (`app.json`)

- Schéma : `invora://`
- Aucune entrée `linking.config` explicite pour les routes legacy — routing file-based uniquement.
- Deep links `invora://auth/login` → **404 Expo** post-suppression → utiliser `invora://auth/enter`.

### Navigation historique (grep codebase)

| Référence runtime | Résultat |
|-------------------|----------|
| `router.push` vers routes legacy | **0** occurrence active |
| `href` vers `auth/login`, `create/recap`, etc. | **0** |
| Chaîne `config → access` | Supprimée avec les 3 fichiers create legacy |

### Documentation / README

Mettre à jour si nécessaire :
- `apps/mobile/README.md` — références `/auth/login`, `/(tabs)/parametres`
- Docs Phase 18/33 — chemins wizard historiques

---

## Table de migration deep links

| Ancien deep link | Nouveau deep link |
|------------------|-------------------|
| `invora://auth/login` | `invora://auth/enter` |
| `invora://auth/register` | `invora://auth/enter` |
| `invora://parametres` | `invora://compte` |
| `invora://partenaires` | `invora://evenements` |
| `invora://evenements/inviter` | `invora://evenements` |
| `invora://evenements/vendre` | `invora://evenements` |
| `.../create/access` | `.../create/participants` |
| `.../create/config` | `.../create/participants` |
| `.../create/recap` | `.../create/publish` |

---

## Routes Hub — ne pas confondre

| Route | Statut Phase 1A |
|-------|-----------------|
| `evenements/[id]/parametres` | ✅ **ACTIVE** — paramètres Mother Card |
| `evenements/[id]/partenaires` | ✅ **ACTIVE** — partenaires événement |
| `(tabs)/parametres` | ❌ **SUPPRIMÉE** — legacy redirect compte |
| `(tabs)/partenaires` | ❌ **SUPPRIMÉE** — legacy redirect liste |

---

## Risque résiduel

| Risque | Niveau | Mitigation |
|--------|--------|------------|
| Bookmarks utilisateurs sur URLs legacy | 🟡 | Migration table ci-dessus |
| Emails marketing avec `/auth/login` | 🟡 | Campagnes → `/auth/enter` |
| Tests E2E sur anciens chemins | 🟡 | Mettre à jour specs |

---

## Critère de sortie

- [x] 9 fichiers route supprimés
- [x] 4 `_layout.tsx` nettoyés
- [x] 0 référence `router.push` vers routes legacy
- [x] Documentation migration deep links
