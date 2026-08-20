/**
 * Résout le module JPG de couverture (ZIP) pour une famille / un label.
 * Évite de dépendre d’URI Metro relatives qui restent noires sur device.
 */
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import type { SubcategoryFamily } from '@/lib/event-subcategory-families';

export function coverModuleForLabel(label: string | null | undefined): number | undefined {
  const pack = label?.trim() ? officialMotherCardByLabel(label) : undefined;
  const mod = pack?.assetModule;
  return mod != null && Number.isFinite(mod) ? mod : undefined;
}

/** Première Mother Card du pack = hero cover de la famille. */
export function coverModuleForFamily(family: SubcategoryFamily): number | undefined {
  for (const v of family.variants) {
    const mod = coverModuleForLabel(v.label);
    if (mod != null) return mod;
  }
  return undefined;
}

/** Toutes les covers ZIP uniques d’une famille (pour carrousel). */
export function coverModulesForFamily(family: SubcategoryFamily): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const v of family.variants) {
    const mod = coverModuleForLabel(v.label);
    if (mod == null || seen.has(mod)) continue;
    seen.add(mod);
    out.push(mod);
  }
  return out;
}
