import {
  INVORA_PALETTE,
  getTheme,
  type InvoraFamilyId,
  type InvoraThemeId,
} from '@/design/palettes';

/** Auto = couleurs de la famille. Un thème signature remplace toute la carte. */
export type SocialPaletteId = 'auto' | InvoraThemeId;

type Stop = { readonly color: string; readonly at: number };

export type LinearPaint = {
  colors: string[];
  locations: number[];
  start: { x: number; y: number };
  end: { x: number; y: number };
};

export type RadialPaint = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  stops: { color: string; at: number }[];
};

export type SocialCardPaint = {
  id: SocialPaletteId;
  mode: 'dark' | 'light';
  base: string;
  wash: LinearPaint | null;
  linearAuras: LinearPaint[];
  radialAuras: RadialPaint[];
  plate: LinearPaint;
  rim: LinearPaint | null;
  border: string;
  highlight: string;
  ink: string;
  sub: string;
  chip: string;
  chipBorder: string;
  accent: string;
  badgeInk: string;
  tintGlow: LinearPaint | null;
  shadow: string;
  logo: 'white' | 'ink';
  sealOpacity: number;
  disc: LinearPaint;
};

const FAMILY_ALIAS: Record<string, InvoraFamilyId> = {
  famille: 'famille',
  famille_ceremonies: 'famille',
  'famille-celebrations': 'famille',
  religion: 'religion',
  religion_spiritualite: 'religion',
  'religion-spiritualite': 'religion',
  business: 'business',
  business_pro: 'business',
  'business-professionnel': 'business',
  education: 'education',
  education_jeunesse: 'education',
  'education-jeunesse': 'education',
  prestige: 'prestige',
  prestige_prive: 'prestige',
  'prestige-prive': 'prestige',
  associations: 'associations',
  associations_communautes: 'associations',
  'associations-communautes': 'associations',
  culture: 'culture',
  culture_tradition: 'culture',
  'culture-tradition': 'culture',
  institution: 'institution',
  institutionnel_officiel: 'institution',
  'institutionnel-officiel': 'institution',
};

export function socialFamilyId(raw?: string | null): InvoraFamilyId {
  const key = raw?.trim() ?? '';
  return FAMILY_ALIAS[key] ?? 'famille';
}

/** Angle CSS : 0° vers le haut, 90° vers la droite. */
export function linearPoints(deg: number): { start: { x: number; y: number }; end: { x: number; y: number } } {
  const r = (deg * Math.PI) / 180;
  const x = Math.sin(r) / 2;
  const y = -Math.cos(r) / 2;
  return {
    start: { x: 0.5 - x, y: 0.5 - y },
    end: { x: 0.5 + x, y: 0.5 + y },
  };
}

function linearPaint(angle: number, stops: readonly Stop[]): LinearPaint {
  return {
    colors: stops.map((stop) => stop.color),
    locations: stops.map((stop) => stop.at / 100),
    ...linearPoints(angle),
  };
}

function solid(color: string): LinearPaint {
  return { colors: [color, color], locations: [0, 1], start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
}

function hexAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function withAlpha(color: string, alpha: number): string {
  if (color.startsWith('#')) return hexAlpha(color, alpha);
  return color;
}

function firstColor(css: string, fallback: string): string {
  return css.match(/rgba?\([^)]+\)|#[0-9A-Fa-f]{3,8}/)?.[0] ?? fallback;
}

export function paintSocialCard(familyRaw: string | null | undefined, themeId: SocialPaletteId = 'auto'): SocialCardPaint {
  const family = INVORA_PALETTE.families[socialFamilyId(familyRaw)];
  const glass = INVORA_PALETTE.glassBases[family.defaultGlass];
  const glow = family.defaultGlass === 'nuit' ? 0.55 : 0.7;

  if (themeId === 'auto') {
    return {
      id: 'auto',
      mode: family.defaultGlass === 'nuit' ? 'dark' : 'light',
      base: glass.base,
      wash: linearPaint(glass.photoWash.angle, glass.photoWash.stops),
      linearAuras: [],
      radialAuras: [],
      plate: linearPaint(glass.glassFill.angle, glass.glassFill.stops),
      rim: null,
      border: glass.glassBorder,
      highlight: family.defaultGlass === 'perle' ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
      ink: glass.text,
      sub: glass.textSecondary,
      chip: glass.chip.fill,
      chipBorder: glass.chip.border,
      accent: family.accentText,
      badgeInk: family.dateDiscText,
      tintGlow: linearPaint(180, [
        { color: hexAlpha(family.tint, glow), at: 0 },
        { color: hexAlpha(family.tint, 0), at: 60 },
      ]),
      shadow: firstColor(glass.shadow, glass.base),
      logo: glass.logo,
      sealOpacity: glass.sealOpacity,
      disc: solid('rgba(255,255,255,0.9)'),
    };
  }

  const theme = getTheme(themeId);
  const linearAuras: LinearPaint[] = [];
  const radialAuras: RadialPaint[] = [];
  for (const aura of theme.aura) {
    if (aura.type === 'linear') {
      linearAuras.push(linearPaint(aura.angle, aura.stops));
    } else {
      radialAuras.push({
        cx: aura.cx,
        cy: aura.cy,
        rx: aura.rx,
        ry: aura.ry,
        stops: aura.stops.map((stop) => ({ color: stop.color, at: stop.at })),
      });
    }
  }

  return {
    id: theme.id,
    mode: theme.mode,
    base: theme.base,
    wash: null,
    linearAuras,
    radialAuras,
    plate: linearPaint(theme.glassFill.angle, theme.glassFill.stops),
    rim: linearPaint(theme.rim.angle, theme.rim.stops),
    border: theme.rim.stops[0]?.color ?? theme.accent,
    highlight: theme.rim.stops[0]?.color ?? theme.accent,
    ink: theme.text,
    sub: withAlpha(theme.text, 0.74),
    chip: theme.chip.fill,
    chipBorder: theme.chip.border,
    accent: theme.accent,
    badgeInk: theme.dateDisc.text,
    tintGlow: null,
    shadow: theme.halo,
    logo: theme.mode === 'light' ? 'ink' : 'white',
    sealOpacity: theme.mode === 'light' ? 0.05 : 0.07,
    disc: linearPaint(theme.dateDisc.fill.angle, theme.dateDisc.fill.stops),
  };
}

export function socialPaletteChoices(): { id: SocialPaletteId; name: string }[] {
  return [
    { id: 'auto', name: 'Famille' },
    ...INVORA_PALETTE.themes.map((theme) => ({ id: theme.id, name: theme.name })),
  ];
}

/** Rond du sélecteur : liseré officiel, ou teinte de famille en mode auto. */
export function socialPaletteSwatch(id: SocialPaletteId, familyRaw?: string | null): LinearPaint {
  if (id === 'auto') {
    const tint = INVORA_PALETTE.families[socialFamilyId(familyRaw)].tint;
    return solid(tint);
  }
  const rim = getTheme(id).rim;
  return linearPaint(rim.angle, rim.stops);
}
