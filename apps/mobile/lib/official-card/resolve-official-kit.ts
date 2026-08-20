import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { hasInvoraKitTemplate } from '@/lib/kits/registry';
import { parseDescriptionSignatureRef } from '@/lib/official-card/sanitize-card-text';
import { styleKitByName, styleKitsForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';

function kitNameFromSignatureRef(ref: string, categorySlug: CreativeCategorySlug): string | undefined {
  const trimmed = ref.trim();
  if (!trimmed) return undefined;
  const prefixed = `${categorySlug}_`;
  if (trimmed.startsWith(prefixed)) return trimmed.slice(prefixed.length);
  if (trimmed.includes('_')) {
    const parts = trimmed.split('_');
    if (parts[0] === categorySlug && parts.length > 1) {
      return parts.slice(1).join('_');
    }
  }
  return trimmed;
}

export type ResolveOfficialKitInput = {
  categorySlug: CreativeCategorySlug | string;
  universe?: MotherCardUniverse;
  description?: string | null;
  selectedVariant?: string | null;
  variantName?: string | null;
  styleKit?: StyleKit | null;
};

export function resolveOfficialStyleKit(input: ResolveOfficialKitInput): StyleKit | undefined {
  if (input.styleKit && hasInvoraKitTemplate(input.styleKit)) {
    return input.styleKit;
  }

  const categorySlug = normalizeCategorySlug(String(input.categorySlug || 'entreprise'));
  const signatureRef =
    parseDescriptionSignatureRef(input.description) ??
    input.selectedVariant ??
    input.variantName ??
    undefined;

  if (signatureRef) {
    const byFull = styleKitByName(signatureRef, categorySlug);
    if (byFull && hasInvoraKitTemplate(byFull)) return byFull;

    const kitName = kitNameFromSignatureRef(signatureRef, categorySlug);
    if (kitName) {
      const byName = styleKitByName(kitName, categorySlug);
      if (byName && hasInvoraKitTemplate(byName)) return byName;
    }
  }

  const kits = styleKitsForCategory(categorySlug, input.universe);
  return kits.find((k) => hasInvoraKitTemplate(k)) ?? kits[0];
}
