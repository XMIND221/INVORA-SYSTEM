/**
 * Systèmes graphiques INVORA — chaque variante est un produit visuel distinct.
 * Pas des palettes : typographies, grilles, ornements, traitements photo, hiérarchie.
 */

export type GraphicSystemId =
  | 'prestige'
  | 'royal'
  | 'minimal'
  | 'luxury'
  | 'crystal'
  | 'future';

export type TypographyToken = {
  family: 'serif' | 'sans' | 'mono';
  size: number;
  weight: 'regular' | 'medium' | 'semibold' | 'bold';
  letterSpacing: number;
  lineHeight: number;
  transform?: 'uppercase' | 'none';
};

export type PhotoTreatmentSpec = {
  overlayOpacity: number;
  overlayColor: string;
  contrast: number;
  saturation: number;
  blurRadius: number;
  gradientAngle: number;
  safeZone: 'top' | 'center' | 'bottom' | 'full';
  cropStyle: 'cover' | 'contain' | 'polaroid' | 'circle';
};

export type GraphicSystem = {
  id: GraphicSystemId;
  label: string;
  description: string;
  hierarchy: 'monument-center' | 'editorial-asymmetric' | 'swiss-grid' | 'noir-luxe' | 'glass-prism' | 'neo-terminal';
  typography: {
    eyebrow: TypographyToken;
    title: TypographyToken;
    subtitle: TypographyToken;
    meta: TypographyToken;
    accent: TypographyToken;
  };
  photo: PhotoTreatmentSpec;
  frame: {
    borderWidth: number;
    borderRadius: number;
    innerPadding: number;
    style: 'gold-frame' | 'african-band' | 'hairline' | 'diamond-cut' | 'glass-edge' | 'neon-glow' | 'none';
  };
  ornament: {
    style: 'laurel' | 'kente' | 'none' | 'diamond' | 'prism' | 'circuit';
    intensity: number;
    position: 'frame' | 'corners' | 'top-band' | 'side-rail' | 'scatter';
  };
  background: {
    type: 'gradient' | 'solid' | 'pattern' | 'mesh';
    angle: number;
    pattern: boolean;
    glass: boolean;
  };
  iconSet: 'classic' | 'heritage' | 'minimal' | 'luxury' | 'crystal' | 'neon';
  animation: 'fade-up' | 'slide-left' | 'scale-in' | 'glow-pulse' | 'prism-shift' | 'glitch';
};

export const GRAPHIC_SYSTEMS: Record<GraphicSystemId, GraphicSystem> = {
  prestige: {
    id: 'prestige',
    label: 'Prestige Améthyste',
    description: 'Monument centré · cadre pourpre · serif majestueux',
    hierarchy: 'monument-center',
    typography: {
      eyebrow: { family: 'sans', size: 8, weight: 'medium', letterSpacing: 3, lineHeight: 12, transform: 'uppercase' },
      title: { family: 'serif', size: 30, weight: 'bold', letterSpacing: 0.5, lineHeight: 36 },
      subtitle: { family: 'serif', size: 14, weight: 'regular', letterSpacing: 0.3, lineHeight: 20 },
      meta: { family: 'sans', size: 11, weight: 'regular', letterSpacing: 1, lineHeight: 16 },
      accent: { family: 'sans', size: 9, weight: 'semibold', letterSpacing: 2, lineHeight: 12, transform: 'uppercase' },
    },
    photo: { overlayOpacity: 0.55, overlayColor: '#0C0A09', contrast: 1.1, saturation: 0.9, blurRadius: 0, gradientAngle: 160, safeZone: 'bottom', cropStyle: 'cover' },
    frame: { borderWidth: 1, borderRadius: 4, innerPadding: 20, style: 'gold-frame' },
    ornament: { style: 'laurel', intensity: 0.8, position: 'frame' },
    background: { type: 'gradient', angle: 160, pattern: false, glass: false },
    iconSet: 'classic',
    animation: 'fade-up',
  },
  royal: {
    id: 'royal',
    label: 'Royal African',
    description: 'Bande kente · composition asymétrique · énergie culturelle',
    hierarchy: 'editorial-asymmetric',
    typography: {
      eyebrow: { family: 'sans', size: 9, weight: 'bold', letterSpacing: 2.5, lineHeight: 12, transform: 'uppercase' },
      title: { family: 'serif', size: 26, weight: 'bold', letterSpacing: 0, lineHeight: 32 },
      subtitle: { family: 'sans', size: 13, weight: 'medium', letterSpacing: 0.2, lineHeight: 18 },
      meta: { family: 'sans', size: 11, weight: 'regular', letterSpacing: 0.5, lineHeight: 15 },
      accent: { family: 'sans', size: 10, weight: 'bold', letterSpacing: 1.5, lineHeight: 12, transform: 'uppercase' },
    },
    photo: { overlayOpacity: 0.45, overlayColor: '#1A1028', contrast: 1.15, saturation: 1.2, blurRadius: 0, gradientAngle: 135, safeZone: 'bottom', cropStyle: 'cover' },
    frame: { borderWidth: 0, borderRadius: 0, innerPadding: 16, style: 'african-band' },
    ornament: { style: 'kente', intensity: 1, position: 'top-band' },
    background: { type: 'pattern', angle: 135, pattern: true, glass: false },
    iconSet: 'heritage',
    animation: 'slide-left',
  },
  minimal: {
    id: 'minimal',
    label: 'Modern White',
    description: 'Grille suisse · blanc aéré · sans ornement',
    hierarchy: 'swiss-grid',
    typography: {
      eyebrow: { family: 'sans', size: 8, weight: 'medium', letterSpacing: 2, lineHeight: 11, transform: 'uppercase' },
      title: { family: 'sans', size: 22, weight: 'semibold', letterSpacing: -0.5, lineHeight: 28 },
      subtitle: { family: 'sans', size: 12, weight: 'regular', letterSpacing: 0, lineHeight: 17 },
      meta: { family: 'sans', size: 10, weight: 'regular', letterSpacing: 0.3, lineHeight: 14 },
      accent: { family: 'mono', size: 8, weight: 'medium', letterSpacing: 1, lineHeight: 11, transform: 'uppercase' },
    },
    photo: { overlayOpacity: 0.15, overlayColor: '#FAFAFA', contrast: 1, saturation: 0.85, blurRadius: 0, gradientAngle: 180, safeZone: 'top', cropStyle: 'contain' },
    frame: { borderWidth: 1, borderRadius: 0, innerPadding: 24, style: 'hairline' },
    ornament: { style: 'none', intensity: 0, position: 'frame' },
    background: { type: 'solid', angle: 180, pattern: false, glass: false },
    iconSet: 'minimal',
    animation: 'scale-in',
  },
  luxury: {
    id: 'luxury',
    label: 'Luxury Black',
    description: 'Noir profond · diamant · titrage monumental',
    hierarchy: 'noir-luxe',
    typography: {
      eyebrow: { family: 'sans', size: 8, weight: 'medium', letterSpacing: 4, lineHeight: 12, transform: 'uppercase' },
      title: { family: 'serif', size: 32, weight: 'bold', letterSpacing: 1, lineHeight: 38 },
      subtitle: { family: 'serif', size: 13, weight: 'regular', letterSpacing: 0.8, lineHeight: 19 },
      meta: { family: 'sans', size: 10, weight: 'regular', letterSpacing: 1.2, lineHeight: 14 },
      accent: { family: 'sans', size: 9, weight: 'semibold', letterSpacing: 2.5, lineHeight: 11, transform: 'uppercase' },
    },
    photo: { overlayOpacity: 0.7, overlayColor: '#000000', contrast: 1.2, saturation: 0.7, blurRadius: 2, gradientAngle: 200, safeZone: 'center', cropStyle: 'cover' },
    frame: { borderWidth: 2, borderRadius: 2, innerPadding: 18, style: 'diamond-cut' },
    ornament: { style: 'diamond', intensity: 0.9, position: 'corners' },
    background: { type: 'gradient', angle: 200, pattern: false, glass: false },
    iconSet: 'luxury',
    animation: 'glow-pulse',
  },
  crystal: {
    id: 'crystal',
    label: 'Crystal',
    description: 'Verre · prisme · lumière froide',
    hierarchy: 'glass-prism',
    typography: {
      eyebrow: { family: 'sans', size: 8, weight: 'medium', letterSpacing: 2.2, lineHeight: 11, transform: 'uppercase' },
      title: { family: 'sans', size: 24, weight: 'semibold', letterSpacing: -0.3, lineHeight: 30 },
      subtitle: { family: 'sans', size: 12, weight: 'regular', letterSpacing: 0.1, lineHeight: 17 },
      meta: { family: 'sans', size: 10, weight: 'regular', letterSpacing: 0.4, lineHeight: 14 },
      accent: { family: 'mono', size: 8, weight: 'medium', letterSpacing: 1.4, lineHeight: 11, transform: 'uppercase' },
    },
    photo: { overlayOpacity: 0.35, overlayColor: '#0F172A', contrast: 1.05, saturation: 1.1, blurRadius: 4, gradientAngle: 45, safeZone: 'bottom', cropStyle: 'cover' },
    frame: { borderWidth: 1, borderRadius: 16, innerPadding: 20, style: 'glass-edge' },
    ornament: { style: 'prism', intensity: 0.6, position: 'scatter' },
    background: { type: 'mesh', angle: 45, pattern: false, glass: true },
    iconSet: 'crystal',
    animation: 'prism-shift',
  },
  future: {
    id: 'future',
    label: 'Future',
    description: 'Terminal néon · grille cyber · typographie mono',
    hierarchy: 'neo-terminal',
    typography: {
      eyebrow: { family: 'mono', size: 8, weight: 'medium', letterSpacing: 2, lineHeight: 11, transform: 'uppercase' },
      title: { family: 'sans', size: 26, weight: 'bold', letterSpacing: -1, lineHeight: 32 },
      subtitle: { family: 'mono', size: 11, weight: 'regular', letterSpacing: 0, lineHeight: 15 },
      meta: { family: 'mono', size: 10, weight: 'regular', letterSpacing: 0.5, lineHeight: 13 },
      accent: { family: 'mono', size: 9, weight: 'bold', letterSpacing: 1.8, lineHeight: 11, transform: 'uppercase' },
    },
    photo: { overlayOpacity: 0.5, overlayColor: '#09090B', contrast: 1.3, saturation: 1.4, blurRadius: 0, gradientAngle: 90, safeZone: 'full', cropStyle: 'cover' },
    frame: { borderWidth: 1, borderRadius: 8, innerPadding: 14, style: 'neon-glow' },
    ornament: { style: 'circuit', intensity: 0.7, position: 'side-rail' },
    background: { type: 'pattern', angle: 90, pattern: true, glass: true },
    iconSet: 'neon',
    animation: 'glitch',
  },
};
