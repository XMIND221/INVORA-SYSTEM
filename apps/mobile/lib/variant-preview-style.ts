import type { GraphicSystemId } from '@/lib/design-graphic-systems';
import type { VariantPreset } from '@/lib/creative-variants';
import { variantDna } from '@/lib/variant-dna';
import { fonts } from '@/constants/theme';

export function titleFontForVariant(variant: VariantPreset | null | undefined): string {
  if (!variant) return fonts.serif;
  const system = variantDna(variant).systemId;
  return serifSystems.has(system) ? fonts.serif : fonts.sansSemiBold;
}

export function previewLayoutForVariant(variant: VariantPreset | null | undefined): {
  flexDirection: 'row' | 'column';
  imageSize: number;
} {
  if (!variant) return { flexDirection: 'row', imageSize: 48 };
  const system = variantDna(variant).systemId;
  if (system === 'future') return { flexDirection: 'column', imageSize: 64 };
  if (system === 'minimal') return { flexDirection: 'row', imageSize: 40 };
  if (system === 'royal') return { flexDirection: 'row', imageSize: 56 };
  return { flexDirection: 'row', imageSize: 48 };
}

export function accentBarHeightForVariant(variant: VariantPreset | null | undefined): number {
  if (!variant) return 3;
  const system = variantDna(variant).systemId;
  if (system === 'luxury' || system === 'royal') return 4;
  if (system === 'minimal') return 1;
  if (system === 'future') return 2;
  if (system === 'crystal') return 2;
  return 3;
}

export function qrSizeForVariant(variant: VariantPreset | null | undefined): number {
  if (!variant) return 52;
  const system = variantDna(variant).systemId;
  if (system === 'future') return 44;
  if (system === 'royal') return 58;
  if (system === 'crystal') return 48;
  return 52;
}

const serifSystems = new Set<GraphicSystemId>(['prestige', 'royal', 'luxury']);
