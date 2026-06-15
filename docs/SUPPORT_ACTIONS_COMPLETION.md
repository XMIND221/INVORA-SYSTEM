# SUPPORT ACTIONS COMPLETION — Phase 8.7B

**Date** : 11 juin 2026  
**Objectif** : Cycle complet supports — 6 actions sans nouvel écran ni nouvelle RPC.

---

## Actions requises

| Action | Implémentation |
|--------|----------------|
| **Prévisualiser** | Modal fullscreen · `LiveSupportRender` |
| **Télécharger** | RPC existante `log_creative_download` |
| **Partager** | `Share.share` + message événement |
| **Modifier** | Sélection variante (studio) · étape variant (create) |
| **Régénérer** | RPC existante `select_creative_variant` → `generate_creative_kit` |
| **Dupliquer** | Copie session locale · original intact |

---

## Composants ajoutés

| Fichier | Rôle |
|---------|------|
| `components/creative/SupportAssetActions.tsx` | Barre 6 actions réutilisable |
| `lib/creative-asset-map.ts` | Map asset_kind → SupportKind · variant preset |
| `lib/support-asset-duplicates.ts` | Clone local `SupportAssetCopy` |
| `services/creative.service.ts` | `regenerateCreativeKit()` wrapper |
| `hooks/useCreativeStudio.ts` | mutation `regenerate` |

---

## Studio (`evenements/[id]/studio.tsx`)

- Chaque asset kit : 6 actions via `SupportAssetActions`
- **Régénérer** : confirme puis `select_creative_variant(selectedVariantId)` — reconstruit kit avec variante · DNA · Mother Card actuels
- **Dupliquer** : `duplicateSupportAsset()` → section « Copie modifiable » (badge · actions sans régénérer/dupliquer sur copie)
- **Modifier (copie)** : choix variante → preview copie uniquement · original DB inchangé
- **Modifier (original)** : scroll variantes existantes

---

## Create preview (`evenements/create/preview.tsx`)

- 6 actions sur chaque format `PreviewTabBar`
- Télécharger : message guidé post-publication studio
- Régénérer / Modifier → étape variant
- Dupliquer → liste copies modifiables locale

---

## Contraintes respectées

- ✅ Aucun nouvel écran
- ✅ Aucune nouvelle RPC (`select_creative_variant` · `log_creative_download`)
- ✅ Aucune nouvelle table
- ✅ Aucune nouvelle architecture

---

## Verdict Phase 8.7B

**PASS** — Les 6 actions sont disponibles sur les flows supports existants (create preview + studio hub).
