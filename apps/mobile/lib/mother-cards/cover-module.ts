/**
 * Résout le module JPG de couverture (ZIP) pour une famille / un label.
 * Évite de dépendre d’URI Metro relatives qui restent noires sur device.
 */
import type { ImageSourcePropType } from 'react-native';
import type { SubcategoryFamily } from '@/lib/event-subcategory-families';
import * as FamilyHero from '@/lib/mother-cards/family-hero-covers';

/** `require(jpg)` = number Metro, parfois `{ uri }` selon le bundler. */
export function isPackCoverModule(mod: unknown): boolean {
  if (typeof mod === 'number') return Number.isFinite(mod);
  if (mod && typeof mod === 'object' && typeof (mod as { uri?: string }).uri === 'string') {
    return (mod as { uri: string }).uri.trim().length > 0;
  }
  return false;
}

export function packCoverSource(mod: unknown): ImageSourcePropType | null {
  if (mod == null) return null;
  if (typeof mod === 'number' && Number.isFinite(mod)) return mod;
  if (typeof mod === 'object') return mod as ImageSourcePropType;
  return null;
}

export function coverAssetForLabel(label: string | null | undefined): unknown {
  const key = label?.trim();
  if (!key) return undefined;
  // Lazy require : évite le cycle Hermes index ↔ covers (Property X doesn't exist).
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { officialMotherCardByLabel } = require('@/lib/mother-cards') as {
    officialMotherCardByLabel: (l: string) => { assetModule?: unknown } | undefined;
  };
  return officialMotherCardByLabel(key)?.assetModule;
}

export function coverModuleForLabel(label: string | null | undefined): number | undefined {
  const mod = coverAssetForLabel(label);
  return typeof mod === 'number' && Number.isFinite(mod) ? mod : undefined;
}

/** Première Mother Card du pack = hero cover de la famille. */
export function coverModuleForFamily(family: SubcategoryFamily): unknown {
  for (const v of family.variants) {
    const mod = coverAssetForLabel(v.label);
    if (isPackCoverModule(mod)) return mod;
  }
  return FamilyHero.familyHeroCoverModule(family.id);
}

function coverAssetKey(mod: unknown): string | null {
  if (typeof mod === 'number' && Number.isFinite(mod)) return `n:${mod}`;
  if (mod && typeof mod === 'object' && typeof (mod as { uri?: string }).uri === 'string') {
    return `u:${(mod as { uri: string }).uri}`;
  }
  return null;
}

/** Toutes les covers ZIP uniques d’une famille (pour carrousel). */
export function coverModulesForFamily(family: SubcategoryFamily): unknown[] {
  const seen = new Set<string>();
  const out: unknown[] = [];
  function add(mod: unknown) {
    const key = coverAssetKey(mod);
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(mod);
  }
  for (const v of family.variants) {
    add(coverAssetForLabel(v.label));
  }
  add(FamilyHero.FAMILY_HERO_COVER_MODULE[family.id]);
  add(FamilyHero.familyHeroCoverModule(family.id));
  return out;
}
