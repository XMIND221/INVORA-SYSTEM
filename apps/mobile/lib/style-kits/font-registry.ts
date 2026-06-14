import type { FontSlug, FontToken } from '@/lib/style-kits/types';
import { fonts } from '@/constants/theme';

/** Noms Expo Google Fonts — chargés dans app/_layout.tsx */
export const FONT_REGISTRY: Record<FontSlug, { regular: string; semibold?: string; bold?: string }> = {
  inter: { regular: fonts.sans, semibold: fonts.sansSemiBold, bold: fonts.sansSemiBold },
  playfair: { regular: fonts.serif, bold: fonts.serif },
  cormorant: { regular: 'Cormorant_400Regular', semibold: 'Cormorant_600SemiBold', bold: 'Cormorant_700Bold' },
  'libre-baskerville': { regular: 'LibreBaskerville_400Regular', bold: 'LibreBaskerville_700Bold' },
  bebas: { regular: 'BebasNeue_400Regular' },
  'dancing-script': { regular: 'DancingScript_400Regular', bold: 'DancingScript_700Bold' },
  'space-grotesk': { regular: 'SpaceGrotesk_400Regular', semibold: 'SpaceGrotesk_600SemiBold', bold: 'SpaceGrotesk_700Bold' },
};

export function fontFamilyFromToken(token: FontToken): string {
  const entry = FONT_REGISTRY[token.slug];
  if (token.weight === 'bold' && entry.bold) return entry.bold;
  if ((token.weight === 'semibold' || token.weight === 'medium') && entry.semibold) return entry.semibold;
  return entry.regular;
}

export const STYLE_KIT_FONT_LOADERS = [
  'Cormorant_400Regular',
  'Cormorant_600SemiBold',
  'Cormorant_700Bold',
  'LibreBaskerville_400Regular',
  'LibreBaskerville_700Bold',
  'BebasNeue_400Regular',
  'DancingScript_400Regular',
  'DancingScript_700Bold',
  'SpaceGrotesk_400Regular',
  'SpaceGrotesk_600SemiBold',
  'SpaceGrotesk_700Bold',
] as const;
