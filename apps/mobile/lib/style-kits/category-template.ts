import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { StyleKit } from '@/lib/style-kits/types';

export type ParentCategoryKey =
  | 'mariage'
  | 'bapteme'
  | 'anniversaire'
  | 'conference'
  | 'formation'
  | 'concert'
  | 'festival'
  | 'networking'
  | 'gala'
  | 'entreprise'
  | 'exposition'
  | 'sport'
  | 'soiree_privee'
  | 'experience_vip';

export const STYLE_KIT_TEMPLATE: Partial<Record<CreativeCategorySlug, ParentCategoryKey>> = {
  fiancailles: 'mariage',
  reunion_familiale: 'anniversaire',
  gala_prive: 'gala',
  diner_prive: 'soiree_privee',
  cocktail_prive: 'soiree_privee',
  reunion_privee: 'soiree_privee',
  assemblee_associative: 'conference',
  seminaire: 'formation',
  rencontre_vip: 'experience_vip',
  lancement_prive: 'entreprise',
  entreprise_prive: 'entreprise',
  lancement: 'entreprise',
  spectacle: 'concert',
  match: 'sport',
  tournoi: 'sport',
  salon_professionnel: 'exposition',
  foire: 'exposition',
  masterclass: 'formation',
  atelier: 'formation',
  showcase: 'concert',
  projection: 'exposition',
  soiree_payante: 'soiree_privee',
  evenement_culturel: 'festival',
};

export const SHARED_STYLE_SLUGS: CreativeCategorySlug[] = [
  'conference',
  'seminaire',
  'formation',
  'networking',
  'gala',
  'lancement',
  'entreprise',
  'exposition',
];

export function parentCategoryForStyleKit(slug: CreativeCategorySlug): ParentCategoryKey {
  const template = STYLE_KIT_TEMPLATE[slug] ?? slug;
  const keys: ParentCategoryKey[] = [
    'mariage', 'bapteme', 'anniversaire', 'conference', 'formation', 'concert',
    'festival', 'networking', 'gala', 'entreprise', 'exposition', 'sport',
    'soiree_privee', 'experience_vip',
  ];
  if (keys.includes(template as ParentCategoryKey)) {
    return template as ParentCategoryKey;
  }
  return 'experience_vip';
}

export function isInheritedSubcategory(slug: CreativeCategorySlug): boolean {
  return slug in STYLE_KIT_TEMPLATE;
}

export function personalizationCacheKey(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): string {
  if (SHARED_STYLE_SLUGS.includes(slug)) {
    return `${slug}:${universe ?? 'inviter'}`;
  }
  return slug;
}

export function hashPersonalizationSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type SubcategoryPersonalizeMeta = {
  label: string;
  description: string;
  universe?: MotherCardUniverse;
};

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const raw = hex.replace('#', '');
  if (raw.length !== 6) return null;
  const n = parseInt(raw, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h /= 6;
  return { h: h * 360, s, l };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  if (s === 0) {
    const v = l * 255;
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255,
  };
}

function shiftHex(hex: string, hueDelta: number, satDelta: number, lightDelta: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const next = hslToRgb(
    (hsl.h + hueDelta + 360) % 360,
    Math.max(0, Math.min(1, hsl.s + satDelta)),
    Math.max(0.05, Math.min(0.95, hsl.l + lightDelta)),
  );
  return rgbToHex(next.r, next.g, next.b);
}

function shiftPalette(
  palette: StyleKit['palette'],
  seed: number,
  index: number,
): StyleKit['palette'] {
  const hue = ((seed + index * 17) % 56) - 28;
  const sat = ((seed >> 3) % 14) / 100 - 0.04;
  const light = ((seed >> 5) % 10) / 100 - 0.03;
  return {
    primary: shiftHex(palette.primary, hue, sat, light),
    accent: shiftHex(palette.accent, hue + 8, sat + 0.05, light),
    text: palette.text,
    surface: shiftHex(palette.surface, hue / 2, sat / 2, light / 2),
    ink: shiftHex(palette.ink, hue, sat, light),
  };
}

export function personalizeSubcategoryKits(
  slug: CreativeCategorySlug,
  baseKits: StyleKit[],
  meta: SubcategoryPersonalizeMeta,
): StyleKit[] {
  const parent = parentCategoryForStyleKit(slug);
  const inherited = isInheritedSubcategory(slug);
  const shared = SHARED_STYLE_SLUGS.includes(slug);
  const cacheKey = personalizationCacheKey(slug, meta.universe);
  const seed = hashPersonalizationSeed(cacheKey);
  const paletteSeed = hashPersonalizationSeed(`${cacheKey}:palette`);

  const rotateOffset = inherited || shared ? seed % 10 : 0;
  const shiftPaletteEnabled = inherited || shared || slug !== parent;

  return baseKits.map((slot) => {
    const sourceIndex = inherited ? ((slot.index - 1 + rotateOffset) % 10) + 1 : slot.index;
    const source = baseKits.find((k) => k.index === sourceIndex) ?? slot;

    const palette = shiftPaletteEnabled
      ? shiftPalette(source.palette, paletteSeed, slot.index)
      : source.palette;

    const contextualLabel = inherited
      ? `${meta.label} · ${source.label}`
      : shared && meta.universe === 'vendre'
        ? `${source.label} · Billetterie`
        : shared && meta.universe === 'inviter'
          ? `${source.label} · Invitation`
          : source.label;

    const contextualBrief = inherited
      ? `${meta.description} — ${source.brief}`
      : shared
        ? `${meta.description} · ${source.brief}`
        : source.brief;

    return {
      ...source,
      index: slot.index,
      id: `${slug}-${slot.index}`,
      categorySlug: slug,
      name: `${slug}_${source.name}`,
      label: contextualLabel,
      brief: contextualBrief,
      palette,
      differentiationTags: [
        ...new Set([...source.differentiationTags, slug.replace(/_/g, '-').slice(0, 12)]),
      ],
    };
  });
}
