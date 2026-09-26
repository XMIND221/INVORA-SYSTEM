import type { EstablishmentType } from '@/types/professional-application';
import type { VenueVisitorTheme } from './themes';
import { offerAccentHue } from '../venue-offer-accent';

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function srgbTransfer(c: number): number {
  const sign = c < 0 ? -1 : 1;
  const abs = Math.abs(c);
  const encoded = abs <= 0.0031308 ? 12.92 * abs : 1.055 * abs ** (1 / 2.4) - 0.055;
  return sign * encoded;
}

/** OKLCH → sRGB. Formule du pack v3 — ne pas substituer une palette hex. */
function oklchToRgba(L: number, C: number, hDeg: number, alpha = 1): string {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const r = Math.round(
    clamp01(srgbTransfer(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)) * 255,
  );
  const g = Math.round(
    clamp01(srgbTransfer(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)) * 255,
  );
  const bl = Math.round(
    clamp01(srgbTransfer(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)) * 255,
  );
  if (alpha >= 0.999) return `rgb(${r},${g},${bl})`;
  return `rgba(${r},${g},${bl},${alpha})`;
}

/** Fond d’app vu à travers perforation et encoches — pack `PAGE`. */
export const INVORA_PASS_PAGE = '#161826' as const;

/**
 * 16 catégories du pack v3. La teinte seule change (`hue` + `muted`).
 * Clé pack `ESPACE_LOISIR` → `salle_espace_loisirs`.
 */
export const INVORA_PASS_CATEGORIES: Record<
  EstablishmentType,
  {
    key: string;
    hue: number;
    muted: boolean;
    themeName: string;
    label: string;
    motifIndex: number;
    motifName: string;
  }
> = {
  musee: { key: 'MUSEE', hue: 58, muted: false, themeName: 'Bronze', label: 'Musée', motifIndex: 0, motifName: 'Colonnade' },
  institution_culturelle: {
    key: 'INSTITUTION_CULTURELLE',
    hue: 285,
    muted: false,
    themeName: 'Indigo',
    label: 'Institution culturelle',
    motifIndex: 1,
    motifName: 'Guilloche',
  },
  galerie: { key: 'GALERIE', hue: 280, muted: true, themeName: 'Argent', label: 'Galerie', motifIndex: 2, motifName: 'Cimaises' },
  parc: { key: 'PARC', hue: 152, muted: false, themeName: 'Forêt', label: 'Parc', motifIndex: 3, motifName: 'Courbes de niveau' },
  parc_animalier: {
    key: 'PARC_ANIMALIER',
    hue: 95,
    muted: false,
    themeName: 'Ocre',
    label: 'Parc animalier',
    motifIndex: 4,
    motifName: 'Lumière filtrée',
  },
  parc_attractions: {
    key: 'PARC_ATTRACTIONS',
    hue: 330,
    muted: false,
    themeName: 'Magenta',
    label: "Parc d'attractions",
    motifIndex: 5,
    motifName: 'Rayonnement',
  },
  exposition: {
    key: 'EXPOSITION',
    hue: 28,
    muted: false,
    themeName: 'Écarlate',
    label: 'Exposition',
    motifIndex: 6,
    motifName: 'Similigravure',
  },
  site_touristique: {
    key: 'SITE_TOURISTIQUE',
    hue: 210,
    muted: false,
    themeName: 'Océan',
    label: 'Site touristique',
    motifIndex: 7,
    motifName: 'Horizons',
  },
  centre_culturel: {
    key: 'CENTRE_CULTUREL',
    hue: 305,
    muted: false,
    themeName: 'Violet',
    label: 'Centre culturel',
    motifIndex: 8,
    motifName: 'Trame modulaire',
  },
  salle_espace_loisirs: {
    key: 'ESPACE_LOISIR',
    hue: 345,
    muted: false,
    themeName: 'Rose',
    label: 'Salle / espace loisir',
    motifIndex: 9,
    motifName: 'Chevrons',
  },
  salle_theatre: {
    key: 'SALLE_THEATRE',
    hue: 12,
    muted: false,
    themeName: 'Grenat',
    label: 'Salle de théâtre',
    motifIndex: 10,
    motifName: 'Plis de rideau',
  },
  complexe_sportif: {
    key: 'COMPLEXE_SPORTIF',
    hue: 135,
    muted: false,
    themeName: 'Émeraude',
    label: 'Complexe sportif',
    motifIndex: 11,
    motifName: 'Couloirs',
  },
  hotel: { key: 'HOTEL', hue: 80, muted: false, themeName: 'Or', label: 'Hôtel', motifIndex: 12, motifName: 'Chevron tissé' },
  conference: { key: 'CONFERENCE', hue: 262, muted: false, themeName: 'Bleu', label: 'Conférence', motifIndex: 13, motifName: 'Réseau' },
  foire: { key: 'FOIRE', hue: 42, muted: false, themeName: 'Ambre', label: 'Foire', motifIndex: 14, motifName: 'Bannes' },
  autre: { key: 'AUTRE', hue: 285, muted: true, themeName: 'Neutre', label: 'Autre', motifIndex: 15, motifName: 'Champ nu' },
};

export const INVORA_PASS_COVER_PATTERN =
  'repeating-linear-gradient(160deg,rgba(233,233,237,.1) 0 11px,rgba(233,233,237,.02) 11px 22px)';

export type InvoraPassTheme = {
  hue: number;
  muted: boolean;
  themeName: string;
  motifIndex: number;
  motifName: string;
  ground: [string, string, string];
  groundBack: [string, string, string];
  veil: [string, string];
  accent: string;
  soft: string;
  line: string;
  dot: string;
  hole: typeof INVORA_PASS_PAGE;
  ink: (alpha: number) => string;
};

/** Toutes les couleurs et le motif d’un pass dérivent de cet angle unique. */
export function invoraPassTheme(type: EstablishmentType, offerName?: string | null): InvoraPassTheme {
  const cat = INVORA_PASS_CATEGORIES[type] ?? INVORA_PASS_CATEGORIES.autre;
  const { hue, muted, themeName, motifIndex, motifName } = cat;
  const accentHue = offerName?.trim() ? offerAccentHue(offerName) : hue;
  const gc = muted ? 0.008 : 0.028;
  const ac = muted ? 0.022 : 0.115;
  const ink = (alpha: number) => oklchToRgba(0.87, ac * 0.7, accentHue, alpha);
  return {
    hue,
    muted,
    themeName,
    motifIndex,
    motifName,
    ground: [
      oklchToRgba(0.255, gc, hue),
      oklchToRgba(0.21, gc * 0.8, hue),
      oklchToRgba(0.168, gc * 0.7, hue),
    ],
    groundBack: [
      oklchToRgba(0.245, gc, hue),
      oklchToRgba(0.205, gc * 0.8, hue),
      oklchToRgba(0.165, gc * 0.7, hue),
    ],
    veil: [oklchToRgba(0.22, gc, hue, 0.12), oklchToRgba(0.17, gc, hue, 0.94)],
    accent: oklchToRgba(0.76, ac, accentHue),
    soft: oklchToRgba(0.84, ac * 0.62, accentHue),
    line: oklchToRgba(0.76, ac, accentHue, 0.34),
    dot: ink(0.18),
    hole: INVORA_PASS_PAGE,
    ink,
  };
}

export function venueVisitorThemeFromPass(type: EstablishmentType): VenueVisitorTheme {
  const t = invoraPassTheme(type);
  return {
    id: `pass_${type}`,
    label: t.themeName,
    paper: false,
    bg: t.ground[0],
    bgAlt: t.ground[2],
    text: '#e9e9ed',
    muted: '#8b8b9a',
    accent: t.accent,
    gold: t.accent,
    ivory: '#e9e9ed',
    overlay: t.veil[1],
    fieldBg: 'rgba(233,233,237,0.09)',
    hole: INVORA_PASS_PAGE,
  };
}
