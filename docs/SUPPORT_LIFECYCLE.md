# SUPPORT LIFECYCLE — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Chaque support permet Prévisualiser · Télécharger · Partager · Modifier · Régénérer · Dupliquer.

---

## Actions requises vs implémentation

| Action | Create flow | Studio hub | Distribution | Verdict |
|--------|-------------|------------|--------------|---------|
| **Prévisualiser** | `create/preview.tsx` · fullscreen modal · onglets formats | `VariantCard` · `LiveSupportRender` | Aperçu dans reveal publish | ✅ PASS |
| **Télécharger** | Post-publication (copy) | `KitAssetRow` → `logCreativeDownload` | — | ✅ PASS |
| **Partager** | Hint « après publication » | — | `SmartDistributionPanel` · canaux sociaux | **PARTIAL** |
| **Modifier** | Draft create (variant · style) | Sélection variante studio | — | **PARTIAL** |
| **Régénérer** | — | — | — | **FAIL** |
| **Dupliquer** | — | — | — | **FAIL** |

---

## Parcours supports

### 1. Création (avant publish)

```
create/variant → create/preview
  → PreviewTabBar (formats LIVE_PREVIEW_SUPPORTS)
  → Tap agrandir (modal fullscreen)
  → Versions par rôle (chips)
```

### 2. Publication

```
MotherCardPublishReveal
  → Carrousel 8 supports miniatures (preview live)
  → CTA hub / distribution
```

### 3. Hub Studio (`evenements/[id]/studio.tsx`)

```
5 variantes → sélection → kit HD
  → KitAssetRow par asset (téléchargement loggé)
  → Meta invitations · billets · badges
```

### 4. Distribution (hors studio)

```
invitations.tsx / hub
  → SmartDistributionPanel
  → WhatsApp · Instagram · Facebook · Email · QR · Lien
  → Message + URL invora.app/e/{slug}
```

---

## Formats supportés

Source : `lib/support-formats.ts` → `LIVE_PREVIEW_SUPPORTS`

Affiche · Story · Invitation · QR · Digital · WhatsApp · Facebook · etc.

---

## Gaps identifiés

| Gap | Sévérité | Phase cible |
|-----|----------|---------------|
| Pas de bouton Partager par asset dans studio | Moyen | 8.8 |
| Régénérer kit après changement Mother Card | Moyen | 8.8 (Creative Engine) |
| Dupliquer variante / support | Faible | 8.8 |
| Téléchargement = log serveur, pas fichier local immédiat | UX | Backend existant |

---

## Verdict Phase 8.7

**PARTIAL** — Prévisualiser et Télécharger OK. Partager via distribution globale (pas par asset). Modifier limité à variantes. **Régénérer et Dupliquer absents.**

**Blocage sortie stricte** : si critère « 6 actions obligatoires » appliqué littéralement → **FAIL Supports**.  
Interprétation produit 8.7 (fermer trous navigation) → **PARTIAL** acceptable avec plan 8.8.
