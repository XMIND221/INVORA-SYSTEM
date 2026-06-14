import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { GRAPHIC_SYSTEMS } from '@/lib/design-graphic-systems';
import type { StyleKit, StyleKitDefinition, FontToken } from '@/lib/style-kits/types';

const FRAME_RADIUS: Record<StyleKit['frame']['style'], number> = {
  'gold-frame': 4,
  'african-band': 0,
  hairline: 0,
  'diamond-cut': 2,
  'glass-edge': 16,
  'neon-glow': 8,
  none: 0,
};

export function buildStyleKit(
  categorySlug: CreativeCategorySlug,
  def: StyleKitDefinition,
): StyleKit {
  const system = GRAPHIC_SYSTEMS[def.systemId];
  const photo = {
    ...system.photo,
    overlayOpacity: def.photoOverlay,
    overlayColor: def.palette.primary,
  };

  return {
    index: def.index,
    id: def.id,
    name: def.name,
    label: def.label,
    mood: def.mood,
    brief: def.brief,
    categorySlug,
    systemId: def.systemId,
    typography: {
      display: fontToken(def.displayFont, 28, 'bold', def.layout.hierarchy === 'neo-terminal' ? 0 : 0.5),
      body: fontToken(def.bodyFont, 13, 'regular', 0.2),
      accent: fontToken(def.bodyFont, 9, 'semibold', 2, 'uppercase'),
    },
    palette: def.palette,
    layout: def.layout,
    frame: {
      style: def.frameStyle,
      borderRadius: FRAME_RADIUS[def.frameStyle],
      innerPadding: system.frame.innerPadding,
    },
    ornament: {
      style: def.ornamentStyle,
      intensity: system.ornament.intensity,
      position: def.ornamentPosition,
      assetKey: def.ornamentAssetKey,
    },
    photo,
    background: { ...system.background },
    effects: {
      grain: def.effects?.grain ?? 0,
      foil: def.effects?.foil ?? 0,
      glow: def.effects?.glow ?? 0,
      duotone: def.effects?.duotone,
    },
    motion: def.motion ?? system.animation,
    differentiationTags: def.differentiationTags,
  };
}

function fontToken(
  slug: StyleKitDefinition['displayFont'],
  size: number,
  weight: StyleKit['typography']['display']['weight'],
  letterSpacing: number,
  transform: 'uppercase' | 'none' = 'none',
): FontToken {
  const family =
    slug === 'dancing-script'
      ? 'script'
      : slug === 'bebas'
        ? 'display'
        : slug === 'playfair' || slug === 'cormorant' || slug === 'libre-baskerville'
          ? 'serif'
          : 'sans';
  return { slug, family: family as FontToken['family'], size, weight, letterSpacing, lineHeight: Math.round(size * 1.25), transform };
}

export function buildCategoryStyleKits(
  categorySlug: CreativeCategorySlug,
  definitions: StyleKitDefinition[],
): StyleKit[] {
  return definitions.map((d) => buildStyleKit(categorySlug, d));
}
