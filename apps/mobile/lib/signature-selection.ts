import type { VariantPreset } from '@/lib/creative-variants';
import { defaultSubStyleForVariant } from '@/lib/design-identity-engine';
import { styleKitToVariantPreset } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import type { CreativeLineId } from '@/lib/signature-studio/lines';
import type { SignatureMasterId } from '@/lib/signature-studio/masters';
import type { ExperienceCreateDraft } from '@/types/experience-create';

/** Projection StyleKit → champs identité du draft */
export function draftFieldsFromStyleKit(kit: StyleKit): Pick<
  ExperienceCreateDraft,
  'selectedVariant' | 'selectedSubStyleId' | 'signatureMasterId' | 'signatureLineId'
> {
  const variant = styleKitToVariantPreset(kit) as VariantPreset;
  const kitId = kit.invoraKitId ?? kit.name;
  return {
    selectedVariant: variant,
    selectedSubStyleId: defaultSubStyleForVariant(variant).id,
    signatureMasterId: (kit.signatureMasterId ?? kitId) as SignatureMasterId | null,
    signatureLineId: kit.signatureLineId ?? null,
  };
}
