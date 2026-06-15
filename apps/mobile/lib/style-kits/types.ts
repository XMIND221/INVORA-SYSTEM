import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { GraphicSystemId } from '@/lib/design-graphic-systems';
import type { PhotoTreatmentSpec } from '@/lib/design-graphic-systems';
import type { SupportKind } from '@/lib/support-formats';

export type StyleMood = 'elegant' | 'festive' | 'cultural' | 'modern' | 'intimate';

export type FontSlug =
  | 'playfair'
  | 'inter'
  | 'cormorant'
  | 'libre-baskerville'
  | 'bebas'
  | 'dancing-script'
  | 'space-grotesk';

export type FontToken = {
  slug: FontSlug;
  family: 'serif' | 'sans' | 'display' | 'script';
  size: number;
  weight: 'regular' | 'medium' | 'semibold' | 'bold';
  letterSpacing: number;
  lineHeight: number;
  transform?: 'uppercase' | 'none';
};

export type OrnamentAssetKey =
  | 'floral-frame'
  | 'kente-band'
  | 'neon-grid'
  | 'ticket-perforation'
  | 'editorial-rule'
  | 'film-grain'
  | 'laurel-corners'
  | 'diamond-frame'
  | 'prism-scatter'
  | 'circuit-rail'
  | 'gold-foil'
  | 'polaroid-stack';

export type StyleKitPalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type StyleKitLayout = {
  hierarchy:
    | 'monument-center'
    | 'editorial-asymmetric'
    | 'swiss-grid'
    | 'noir-luxe'
    | 'glass-prism'
    | 'neo-terminal';
  titleZone: 'top' | 'center' | 'bottom';
  photoZone: 'full' | 'top-half' | 'bottom-half' | 'circle';
  qrZone: 'bottom-right' | 'bottom-center' | 'side';
  contentFlow: 'stack' | 'split' | 'overlay';
  density: 'airy' | 'balanced' | 'compact';
};

export type StyleKit = {
  index: number;
  id: string;
  name: string;
  label: string;
  mood: StyleMood[];
  brief: string;
  categorySlug: CreativeCategorySlug;
  systemId: GraphicSystemId;
  typography: { display: FontToken; body: FontToken; accent: FontToken };
  palette: StyleKitPalette;
  layout: StyleKitLayout;
  frame: {
    style: 'gold-frame' | 'african-band' | 'hairline' | 'diamond-cut' | 'glass-edge' | 'neon-glow' | 'none';
    borderRadius: number;
    innerPadding: number;
  };
  ornament: {
    style: 'laurel' | 'kente' | 'none' | 'diamond' | 'prism' | 'circuit';
    intensity: number;
    position: 'frame' | 'corners' | 'top-band' | 'side-rail' | 'scatter';
    assetKey: OrnamentAssetKey;
  };
  photo: PhotoTreatmentSpec;
  background: {
    type: 'gradient' | 'solid' | 'pattern' | 'mesh';
    angle: number;
    pattern: boolean;
    glass: boolean;
    textureKey?: string;
  };
  effects: { grain: number; foil: number; glow: number; duotone?: string };
  motion: 'fade-up' | 'slide-left' | 'scale-in' | 'glow-pulse' | 'prism-shift' | 'glitch';
  differentiationTags: string[];
  signatureMasterId?: string;
  signatureLineId?: import('@/lib/signature-studio/lines').CreativeLineId;
  /** Kit INVORA — identité design + format natif */
  invoraKitId?: string;
  primarySupportKind?: SupportKind;
  /** Canvas signature INVORA — template artistique dédié */
  signatureTemplateId?: import('@/lib/signature-canvas/types').SignatureTemplateId;
};

/** Input partiel pour construire un StyleKit */
export type StyleKitDefinition = {
  index: number;
  id: string;
  name: string;
  label: string;
  mood: StyleMood[];
  brief: string;
  systemId: GraphicSystemId;
  displayFont: FontSlug;
  bodyFont: FontSlug;
  palette: StyleKitPalette;
  layout: StyleKitLayout;
  frameStyle: StyleKit['frame']['style'];
  ornamentAssetKey: OrnamentAssetKey;
  ornamentStyle: StyleKit['ornament']['style'];
  ornamentPosition: StyleKit['ornament']['position'];
  photoOverlay: number;
  effects?: Partial<StyleKit['effects']>;
  motion?: StyleKit['motion'];
  differentiationTags: string[];
};

export type StyleKitMoodFilter = StyleMood | 'all';

/** Compat creative engine — projection palette-only */
export type VariantPresetProjection = {
  index: number;
  name: string;
  label: string;
  palette: { primary: string; accent: string; text: string };
};
