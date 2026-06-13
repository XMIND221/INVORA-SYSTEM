/**
 * DNA Engine V2 — chaque variante = système graphique complet
 * Typographie · hiérarchie · placement · formes · QR · badges · billets · affiches · animations · cartes
 * Objectif : 90%+ de différence visuelle entre variantes
 */
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { universeForCategory, type CategoryUniverse } from '@/lib/category-universe';
import type { VariantPreset } from '@/lib/creative-variants';
import type { GraphicSystem, GraphicSystemId } from '@/lib/design-graphic-systems';
import type { InvoraDesignIdentity } from '@/lib/design-identity-engine';
import { graphicSystemIdForVariant, resolveDesignIdentity } from '@/lib/design-identity-engine';
import type { SubStyle } from '@/lib/design-substyles';
import { royalAfricanForSubStyle } from '@/lib/royal-african-engine';
import type { SupportComposition } from '@/lib/support-compositions';
import type { MotionPreset } from '@/design/motion-system';
import { motionForPreset } from '@/design/motion-system';
import type { SupportKind } from '@/lib/support-formats';

/** ADN graphique complet — produit visuel distinct par variante × sous-style × catégorie */
export type VisualDnaProfile = {
  systemId: GraphicSystemId;
  variantName: string;
  variantLabel: string;
  subStyle: SubStyle;
  universe: CategoryUniverse;
  system: GraphicSystem;
  composition: SupportComposition;
  palette: { primary: string; accent: string; text: string };
  typography: {
    titleScale: number;
    titleAlign: 'center' | 'left' | 'right';
    hierarchy: GraphicSystem['hierarchy'];
    accentWeight: SubStyle['modifiers']['accentWeight'];
  };
  placement: {
    titleZone: SupportComposition['titleZone'];
    qrZone: SupportComposition['qrZone'];
    photoZone: SupportComposition['photoZone'];
    contentFlow: SupportComposition['contentFlow'];
    density: SupportComposition['density'];
  };
  shapes: {
    cardShape: SupportComposition['cardShape'];
    borderRadius: number;
    borderWidth: number;
    frameStyle: GraphicSystem['frame']['style'];
  };
  qr: { scale: number; zone: SupportComposition['qrZone']; geoEnabled: boolean };
  ornaments: {
    style: GraphicSystem['ornament']['style'];
    intensity: number;
    position: GraphicSystem['ornament']['position'];
    royalBand?: string[];
  };
  photo: {
    overlay: number;
    saturation: number;
    contrast: number;
    cropStyle: GraphicSystem['photo']['cropStyle'];
    safeZone: GraphicSystem['photo']['safeZone'];
  };
  animation: {
    preset: MotionPreset;
    systemAnim: GraphicSystem['animation'];
    duration: number;
    spring: { damping: number; stiffness: number };
  };
  cards: {
    glass: boolean;
    pattern: boolean;
    gradientAngle: number;
    iconSet: GraphicSystem['iconSet'];
  };
  /** Score de différenciation 0–100 vs variante de base */
  differentiationScore: number;
};

function titleAlignFor(system: GraphicSystem, composition: SupportComposition): 'center' | 'left' | 'right' {
  if (composition.titleZone === 'left-third') return 'left';
  if (composition.titleZone === 'right-panel') return 'right';
  if (system.hierarchy === 'editorial-asymmetric' || system.hierarchy === 'swiss-grid') return 'left';
  return 'center';
}

function differentiationScore(systemId: GraphicSystemId, subStyle: SubStyle): number {
  const base = { prestige: 72, royal: 88, minimal: 65, luxury: 78, crystal: 74, future: 82 }[systemId] ?? 70;
  const subBonus = (subStyle.index - 1) * 4;
  return Math.min(98, base + subBonus);
}

export function resolveVisualDna(
  variant: VariantPreset,
  kind: SupportKind,
  categorySlug: CreativeCategorySlug | '' = '',
  subStyleId?: string | null,
): VisualDnaProfile {
  const identity = resolveDesignIdentity(variant, kind, subStyleId);
  const universe = universeForCategory(categorySlug);
  const { system, subStyle, composition, palette } = identity;
  const mods = subStyle.modifiers;
  const motion = motionForPreset(universe.motion);

  const royalBand =
    system.id === 'royal'
      ? royalAfricanForSubStyle(subStyle.index).bandColors
      : undefined;

  return {
    systemId: system.id,
    variantName: variant.name,
    variantLabel: variant.label,
    subStyle,
    universe,
    system,
    composition,
    palette,
    typography: {
      titleScale: system.typography.title.size * mods.titleScale,
      titleAlign: titleAlignFor(system, composition),
      hierarchy: system.hierarchy,
      accentWeight: mods.accentWeight,
    },
    placement: {
      titleZone: composition.titleZone,
      qrZone: composition.qrZone,
      photoZone: composition.photoZone,
      contentFlow: composition.contentFlow,
      density: composition.density,
    },
    shapes: {
      cardShape: composition.cardShape,
      borderRadius: Math.max(0, system.frame.borderRadius + mods.borderRadiusDelta),
      borderWidth: system.frame.borderWidth,
      frameStyle: system.frame.style,
    },
    qr: {
      scale: mods.qrScale,
      zone: composition.qrZone,
      geoEnabled: composition.showMapActions,
    },
    ornaments: {
      style: system.ornament.style,
      intensity: system.ornament.intensity * mods.ornamentScale,
      position: system.ornament.position,
      royalBand,
    },
    photo: {
      overlay: Math.min(0.95, system.photo.overlayOpacity + mods.photoOverlayDelta),
      saturation: system.photo.saturation,
      contrast: system.photo.contrast,
      cropStyle: system.photo.cropStyle,
      safeZone: system.photo.safeZone,
    },
    animation: {
      preset: universe.motion,
      systemAnim: system.animation,
      duration: motion.duration,
      spring: motion.spring,
    },
    cards: {
      glass: system.background.glass,
      pattern: system.background.pattern,
      gradientAngle: system.photo.gradientAngle,
      iconSet: system.iconSet,
    },
    differentiationScore: differentiationScore(system.id, subStyle),
  };
}

/** @deprecated Préférer resolveVisualDna */
export type VisualDna = ReturnType<typeof visualDnaForVariant>;

export function visualDnaForVariant(
  variant: VariantPreset,
  kind: SupportKind = 'affiche',
  subStyleId?: string | null,
  categorySlug: CreativeCategorySlug | '' = '',
): VisualDnaProfile {
  return resolveVisualDna(variant, kind, categorySlug, subStyleId);
}

export function dnaFromIdentity(
  identity: InvoraDesignIdentity,
  categorySlug: CreativeCategorySlug | '' = '',
): VisualDnaProfile {
  return resolveVisualDna(
    { index: 1, name: identity.variantName, label: identity.variantLabel, palette: identity.palette },
    identity.composition.kind,
    categorySlug,
    identity.subStyle.id,
  );
}
