import type { StyleKit } from '@/lib/style-kits/types';
import type { ArtDirection, SignatureTemplateId } from '@/lib/signature-canvas/types';
import {
  artDirectionFromInvoraKit,
  getInvoraKitMeta,
  hasInvoraKitTemplate,
} from '@/lib/kits/registry';

export function artDirectionForKit(kit: StyleKit): ArtDirection | null {
  const lovable = artDirectionFromInvoraKit(kit);
  if (lovable) return lovable;
  return null;
}

export function hasSignatureCanvas(kit: StyleKit): boolean {
  return hasInvoraKitTemplate(kit);
}

export function signatureTemplateIdForKit(kit: StyleKit): SignatureTemplateId | null {
  const meta = getInvoraKitMeta(kit.categorySlug, kit.name);
  return meta?.templateId ?? null;
}
