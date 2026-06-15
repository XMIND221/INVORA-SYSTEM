import type { VariantPreset } from '@/lib/creative-variants';
import type { GraphicSystem, GraphicSystemId } from '@/lib/design-graphic-systems';
import { GRAPHIC_SYSTEMS } from '@/lib/design-graphic-systems';
import { styleKitByName } from '@/lib/style-kits';
import type { SubStyle } from '@/lib/design-substyles';
import { defaultSubStyle, findSubStyle } from '@/lib/design-substyles';
import type { SupportComposition } from '@/lib/support-compositions';
import { compositionFor } from '@/lib/support-compositions';
import type { SupportKind } from '@/lib/support-formats';

/** Identité visuelle résolue — Catégorie → Variante → Sous-style → Support */
export type InvoraDesignIdentity = {
  system: GraphicSystem;
  subStyle: SubStyle;
  composition: SupportComposition;
  palette: { primary: string; accent: string; text: string };
  variantName: string;
  variantLabel: string;
};

const SYSTEM_BY_VARIANT_NAME: Record<string, GraphicSystemId> = {
  prestige_noir_or: 'prestige',
  royal_africain: 'royal',
  minimal_moderne: 'minimal',
  luxe_premium: 'luxury',
  elegance_blanche: 'crystal',
  future_neon: 'future',
  tech_modern: 'future',
  digital_learning: 'future',
  underground: 'future',
  festif_neon: 'future',
};

const SYSTEM_BY_INDEX: GraphicSystemId[] = ['prestige', 'royal', 'minimal', 'luxury', 'crystal', 'future'];

export function graphicSystemIdForVariant(variant: VariantPreset): GraphicSystemId {
  const kit = styleKitByName(variant.name);
  if (kit) return kit.systemId;
  const byName = SYSTEM_BY_VARIANT_NAME[variant.name];
  if (byName) return byName;
  return SYSTEM_BY_INDEX[(variant.index - 1) % SYSTEM_BY_INDEX.length] ?? 'prestige';
}

export function resolveDesignIdentity(
  variant: VariantPreset,
  kind: SupportKind,
  subStyleId?: string | null,
): InvoraDesignIdentity {
  const systemId = graphicSystemIdForVariant(variant);
  const system = GRAPHIC_SYSTEMS[systemId];
  const subStyle = findSubStyle(systemId, subStyleId);
  const composition = compositionFor(kind, systemId);

  return {
    system,
    subStyle,
    composition,
    palette: variant.palette,
    variantName: variant.name,
    variantLabel: variant.label,
  };
}

export function defaultSubStyleForVariant(variant: VariantPreset): SubStyle {
  return defaultSubStyle(graphicSystemIdForVariant(variant));
}

/** @deprecated Utiliser resolveDesignIdentity — conservé pour migration progressive */
export type LegacyVisualDna = {
  id: GraphicSystemId;
  titleAlign: 'center' | 'left';
  titleSize: number;
  titleFont: 'serif' | 'sans';
  contentAlign: 'bottom' | 'center' | 'spread';
  ornament: 'gold-frame' | 'african-band' | 'none' | 'diamond' | 'glass' | 'neon';
  pattern: boolean;
  glass: boolean;
  gradientAngle: number;
};

export function legacyDnaFromIdentity(identity: InvoraDesignIdentity): LegacyVisualDna {
  const { system, subStyle } = identity;
  const frameMap: Record<GraphicSystem['frame']['style'], LegacyVisualDna['ornament']> = {
    'gold-frame': 'gold-frame',
    'african-band': 'african-band',
    hairline: 'none',
    'diamond-cut': 'diamond',
    'glass-edge': 'glass',
    'neon-glow': 'neon',
    none: 'none',
  };

  return {
    id: system.id,
    titleAlign: system.hierarchy === 'editorial-asymmetric' || system.hierarchy === 'swiss-grid' ? 'left' : 'center',
    titleSize: Math.round(system.typography.title.size * subStyle.modifiers.titleScale),
    titleFont: system.typography.title.family === 'serif' ? 'serif' : 'sans',
    contentAlign:
      identity.composition.titleZone === 'bottom' || identity.composition.titleZone === 'overlay-bottom'
        ? 'bottom'
        : identity.composition.density === 'airy'
          ? 'spread'
          : 'center',
    ornament: frameMap[system.frame.style],
    pattern: system.background.pattern,
    glass: system.background.glass,
    gradientAngle: system.photo.gradientAngle,
  };
}
