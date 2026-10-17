import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/** Chemins du pack ZIP → require Metro. Les SVG du pack n’ont pas de transformer Expo Go : sceau/wordmark = PNG officiels. */
function loadGlassAsset(p: string): unknown {
  switch (p) {
    case 'images/types/photo-01.jpg':
      return require('@/assets/invora-glass/images/types/photo-01.jpg');
    case 'images/types/photo-02.jpg':
      return require('@/assets/invora-glass/images/types/photo-02.jpg');
    case 'images/types/photo-03.jpg':
      return require('@/assets/invora-glass/images/types/photo-03.jpg');
    case 'images/types/photo-04.jpg':
      return require('@/assets/invora-glass/images/types/photo-04.jpg');
    case 'images/types/photo-05.jpg':
      return require('@/assets/invora-glass/images/types/photo-05.jpg');
    case 'images/types/photo-06.jpg':
      return require('@/assets/invora-glass/images/types/photo-06.jpg');
    case 'images/types/photo-07.jpg':
      return require('@/assets/invora-glass/images/types/photo-07.jpg');
    case 'images/types/photo-08.jpg':
      return require('@/assets/invora-glass/images/types/photo-08.jpg');
    case 'images/types/photo-09.jpg':
      return require('@/assets/invora-glass/images/types/photo-09.jpg');
    case 'images/types/photo-10.jpg':
      return require('@/assets/invora-glass/images/types/photo-10.jpg');
    case 'images/types/photo-11.jpg':
      return require('@/assets/invora-glass/images/types/photo-11.jpg');
    case 'images/types/photo-12.jpg':
      return require('@/assets/invora-glass/images/types/photo-12.jpg');
    case 'images/types/photo-13.jpg':
      return require('@/assets/invora-glass/images/types/photo-13.jpg');
    case 'images/types/photo-14.jpg':
      return require('@/assets/invora-glass/images/types/photo-14.jpg');
    case 'images/cover-01-famille-celebrations-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-01-famille-celebrations-wide-3x.png');
    case 'images/cover-01-famille-celebrations-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-01-famille-celebrations-tile-3x.png');
    case 'images/cover-02-religion-spiritualite-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-02-religion-spiritualite-wide-3x.png');
    case 'images/cover-02-religion-spiritualite-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-02-religion-spiritualite-tile-3x.png');
    case 'images/cover-03-business-professionnel-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-03-business-professionnel-wide-3x.png');
    case 'images/cover-03-business-professionnel-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-03-business-professionnel-tile-3x.png');
    case 'images/cover-04-education-jeunesse-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-04-education-jeunesse-wide-3x.png');
    case 'images/cover-04-education-jeunesse-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-04-education-jeunesse-tile-3x.png');
    case 'images/cover-05-prestige-prive-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-05-prestige-prive-wide-3x.png');
    case 'images/cover-05-prestige-prive-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-05-prestige-prive-tile-3x.png');
    case 'images/cover-06-associations-communautes-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-06-associations-communautes-wide-3x.png');
    case 'images/cover-06-associations-communautes-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-06-associations-communautes-tile-3x.png');
    case 'images/cover-07-culture-tradition-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-07-culture-tradition-wide-3x.png');
    case 'images/cover-07-culture-tradition-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-07-culture-tradition-tile-3x.png');
    case 'images/cover-08-institutionnel-officiel-wide-3x.png':
      return require('@/assets/invora-glass/images/cover-08-institutionnel-officiel-wide-3x.png');
    case 'images/cover-08-institutionnel-officiel-tile-3x.png':
      return require('@/assets/invora-glass/images/cover-08-institutionnel-officiel-tile-3x.png');
    case 'brand/symbol-white.svg':
      return INVORA_BRAND.symboleBlanc;
    case 'brand/symbol-ink.svg':
      return INVORA_BRAND.symboleNoir;
    case 'brand/wordmark-white.svg':
      return INVORA_BRAND.typographie;
    case 'brand/wordmark-ink.svg':
      return INVORA_BRAND.logoCompletNoir;
    default:
      return undefined;
  }
}

const cache: Record<string, unknown> = {};

export function glassAsset(p: string) {
  if (p in cache) return cache[p];
  const s = loadGlassAsset(p);
  if (s == null) throw new Error('Asset Glass manquant : ' + p);
  cache[p] = s;
  return s;
}
