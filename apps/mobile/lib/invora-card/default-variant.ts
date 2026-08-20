import type { VariantPreset } from '@/lib/creative-variants';

/** Variante synthétique — identité INVORA unique (remplace les 10 kits) */
export const INVORA_CARD_VARIANT: VariantPreset = {
  index: 1,
  name: 'invora_card',
  label: 'INVORA',
  palette: {
    primary: '#0A0A0A',
    accent: '#E8C26B',
    text: '#F5F1E8',
  },
};

export const INVORA_CARD_MASTER_ID = 'invora_card' as const;

export function invoraCardDraftIdentity(): {
  selectedVariant: VariantPreset;
  signatureMasterId: typeof INVORA_CARD_MASTER_ID;
  signatureLineId: null;
  selectedSubStyleId: string;
} {
  return {
    selectedVariant: INVORA_CARD_VARIANT,
    signatureMasterId: INVORA_CARD_MASTER_ID,
    signatureLineId: null,
    selectedSubStyleId: '',
  };
}
