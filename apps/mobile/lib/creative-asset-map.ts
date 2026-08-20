import type { CreativeVariant } from '@/types/creative';
import type { VariantPreset } from '@/lib/creative-variants';
import type { SupportKind } from '@/lib/support-formats';

export function supportKindFromAssetKind(_kind: string): SupportKind {
  return 'official';
}

export function variantPresetFromCreative(variant: CreativeVariant): VariantPreset {
  const identity =
    variant.identity && typeof variant.identity === 'object' && !Array.isArray(variant.identity)
      ? variant.identity
      : {};
  const palette = identity.palette as Record<string, string> | undefined;
  return {
    index: variant.index,
    name: variant.name,
    label: variant.label,
    palette: {
      primary: palette?.primary ?? '#0C0A09',
      accent: palette?.accent ?? '#D4AF37',
      text: palette?.text ?? '#FAFAF9',
    },
  };
}

import { OFFICIAL_INVORA_CARD } from '@/lib/invora-supports';

export function officialCardShareMessage(title: string, publicUrl: string): string {
  return `${title} — ${OFFICIAL_INVORA_CARD.title}\n${publicUrl}`;
}

/** @deprecated */
export function supportShareMessage(title: string, _kind: SupportKind, publicUrl: string): string {
  return officialCardShareMessage(title, publicUrl);
}
