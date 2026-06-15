# INVORA Visual Signature System

Système créatif INVORA — **140 Style Kits** (14 catégories parentes × 10 styles), identité graphique complète (typographie, composition, ornements, effets), propagation Mother Card, export PNG serveur.

## Architecture

```
StyleKit (catalog) → styleKitsForCategory(slug) → StyleKitRenderer
                  ↘ variantPresetsFromStyleKits (compat RPC/legacy)
                  ↘ supabase/seeds/style-kits-presets.json (migration)
```

## Catégories parentes (14)

`mariage`, `bapteme`, `anniversaire`, `conference`, `formation`, `concert`, `festival`, `networking`, `gala`, `entreprise`, `exposition`, `sport`, `soiree_privee`, `experience_vip`

Sous-catégories héritent via `STYLE_KIT_TEMPLATE` dans `apps/mobile/lib/style-kits/index.ts`.

## Fichiers clés

| Zone | Fichier |
|------|---------|
| Modèle | `apps/mobile/lib/style-kits/types.ts` |
| Catalog | `apps/mobile/lib/style-kits/catalog/*.ts` |
| Résolution | `apps/mobile/lib/style-kits/index.ts` |
| Rendu | `apps/mobile/components/creative/StyleKitRenderer.tsx` |
| Ornements | `apps/mobile/components/creative/ornaments/StyleKitOrnaments.tsx` |
| Galerie UX | `apps/mobile/components/create/StyleAtelierGallery.tsx` |
| Migration | `supabase/migrations/20250612000001_style_kits_10_variants.sql` |
| Export PNG | `services/creative-render/` |

## Scripts

```bash
# Regénérer seeds Supabase depuis le catalog mobile
cd apps/mobile && npx tsx scripts/export-style-kits-seed.ts

# Sync wrapper
node scripts/sync-style-kits-to-supabase.mjs

# QA différenciation 10 styles/cat
node scripts/audit-style-kit-differentiation.mjs
```

## Moods (filtres galerie)

`elegant` · `festive` · `cultural` · `modern` · `intimate`

## Export HD

1. Mobile appelle RPC `export_creative_asset(asset_id)` → queue + path `creative-exports/…`
2. Service `creative-render` (Satori + resvg) produit PNG print
3. Bucket Supabase `creative-exports`

## Règle produit

**1 style choisi = ADN visuel sur tous les supports** (affiche, invitation, pass, wallet, hub).
