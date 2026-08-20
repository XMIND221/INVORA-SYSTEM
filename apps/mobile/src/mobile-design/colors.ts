/**
 * Palette INVORA Braise — chrome global (Event OS).
 * Source : package invora-theme (theme.json / tokens/colors.json).
 *
 * Deux modes : nuit (sombre) et papier (clair). L’accent braise reste identique.
 * Les palettes ADN Mother Cards restent hors de ce fichier.
 * Les tokens scanner* alimentent le verdict plein écran (palette dédiée, hors Braise/Lagune).
 */

export type ColorSchemeName = 'light' | 'dark';

/** Rampes officielles du package */
export const ramps = {
  night: {
    50: '#E9EBEF',
    100: '#C6CBD4',
    200: '#98A1AF',
    300: '#6E7683',
    400: '#4A515D',
    500: '#3A4455',
    600: '#2B3340',
    700: '#1D232E',
    800: '#161B24',
    900: '#10141B',
    950: '#0B0E13',
  },
  braise: {
    100: '#FDEDE3',
    200: '#FAD5C0',
    300: '#F5B491',
    400: '#EE8F5F',
    500: '#E4703A',
    600: '#C2562A',
    700: '#96401F',
    800: '#6A2D16',
    900: '#3A1D10',
  },
  lagune: {
    100: '#E2F6F4',
    200: '#B9E9E4',
    300: '#86D6CE',
    400: '#4FBDB2',
    500: '#2AA096',
    600: '#1F827A',
    700: '#17635D',
    800: '#114540',
    900: '#0E2E2C',
  },
} as const;

const sharedAccents = {
  /** Fond QR — exception lisibilité scanner (jamais teinté) */
  qrCanvas: '#FFFFFF',
  warmForeground: '#FFF8EE',
  gold: '#D4AF37',
  goldSoft: '#E8C547',
  vendre: '#3B82F6',
  vendreSoft: '#6B8EFF',
  whatsapp: '#25D366',
} as const;

function withAliases(semantic: {
  bgBase: string;
  bgSecondary: string;
  surface: string;
  surfaceElevated: string;
  surfaceRaised: string;
  surfaceInteractive: string;
  surfaceInverse: string;
  border: string;
  borderStrong: string;
  borderAccent: string;
  text: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;
  textOnAccent: string;
  textOnInverse: string;
  accent: string;
  accentHover: string;
  accentPressed: string;
  accentSubtle: string;
  accentText: string;
  accentSecondary: string;
  accent2: string;
  accent2Subtle: string;
  accent2Text: string;
  success: string;
  successSubtle: string;
  warning: string;
  warningSubtle: string;
  danger: string;
  error: string;
  errorSubtle: string;
  info: string;
  infoSubtle: string;
  scannerValidBg: string;
  scannerValidInk: string;
  scannerDeniedBg: string;
  scannerDeniedInk: string;
  scrim: string;
  skeleton: string;
  skeletonHighlight: string;
  qrCanvas: string;
  glass: string;
  glassBorder: string;
  warmForeground: string;
  gold: string;
  goldSoft: string;
  vendre: string;
  vendreSoft: string;
  whatsapp: string;
}) {
  return {
    ...semantic,
    background: semantic.bgBase,
    card: semantic.surface,
    foreground: semantic.textPrimary,
    mutedForeground: semantic.textSecondary,
    primary: semantic.textPrimary,
    primaryForeground: semantic.bgBase,
    surface2: semantic.surfaceRaised,
    surface3: semantic.surfaceInteractive,
    accentForeground: semantic.textOnAccent,
    destructive: semantic.error,
    bg: semantic.bgBase,
    muted: semantic.textMuted,
  };
}

const darkSemantic = {
  bgBase: '#0B0E13',
  bgSecondary: '#10141B',
  surface: '#161B24',
  surfaceElevated: '#1D232E',
  surfaceRaised: '#1D232E',
  surfaceInteractive: '#252C39',
  surfaceInverse: '#F2EFEA',
  border: '#2B3340',
  borderStrong: '#3A4455',
  borderAccent: '#E4703A',
  text: '#F2EFEA',
  textPrimary: '#F2EFEA',
  textSecondary: '#A6AEBB',
  textMuted: '#6E7683',
  textDisabled: '#4A515D',
  textOnAccent: '#0B0E13',
  textOnInverse: '#0B0E13',
  accent: '#E4703A',
  accentHover: '#EE8F5F',
  accentPressed: '#C2562A',
  accentSubtle: '#3A1D10',
  accentText: '#F5B491',
  accentSecondary: '#2AA096',
  accent2: '#2AA096',
  accent2Subtle: '#0E2E2C',
  accent2Text: '#86D6CE',
  success: '#4CC38A',
  successSubtle: '#0F2E22',
  warning: '#E8B54A',
  warningSubtle: '#33280E',
  danger: '#E4574C',
  error: '#E4574C',
  errorSubtle: '#37150F',
  info: '#4FBDB2',
  infoSubtle: '#0E2E2C',
  scannerValidBg: '#0F3A2C',
  scannerValidInk: '#7BE8AE',
  scannerDeniedBg: '#3E1512',
  scannerDeniedInk: '#FF9384',
  scrim: 'rgba(6,8,11,0.72)',
  skeleton: '#1D232E',
  skeletonHighlight: '#252C39',
  glass: 'rgba(29, 35, 46, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  ...sharedAccents,
};

const lightSemantic = {
  /** Papier pêche — la braise se lit dans le fond, pas seulement les boutons. */
  bgBase: '#F8EFE4',
  bgSecondary: '#F3E4D4',
  surface: '#FFF8F1',
  surfaceElevated: '#FFFFFF',
  surfaceRaised: '#FFF8F1',
  surfaceInteractive: '#F8DCC8',
  surfaceInverse: '#1A1410',
  border: '#EED2BC',
  borderStrong: '#E4B898',
  borderAccent: '#E4703A',
  text: '#1C1410',
  textPrimary: '#1C1410',
  textSecondary: '#6B5348',
  textMuted: '#A07A66',
  textDisabled: '#C9B4A6',
  textOnAccent: '#FFFFFF',
  textOnInverse: '#FFF8F1',
  accent: '#E4703A',
  accentHover: '#EE8F5F',
  accentPressed: '#C2562A',
  accentSubtle: '#FAD5C0',
  accentText: '#C2562A',
  accentSecondary: '#2AA096',
  accent2: '#2AA096',
  accent2Subtle: '#D4F0EC',
  accent2Text: '#1F827A',
  success: '#1F8A54',
  successSubtle: '#E6F6EE',
  warning: '#C9A227',
  warningSubtle: '#F8ECD0',
  danger: '#C63B32',
  error: '#C63B32',
  errorSubtle: '#FDECEA',
  info: '#1F827A',
  infoSubtle: '#D4F0EC',
  scannerValidBg: '#0F3A2C',
  scannerValidInk: '#7BE8AE',
  scannerDeniedBg: '#3E1512',
  scannerDeniedInk: '#FF9384',
  scrim: 'rgba(248, 239, 228, 0.22)',
  skeleton: '#F3E4D4',
  skeletonHighlight: '#FFF8F1',
  glass: 'rgba(255, 248, 241, 0.72)',
  glassBorder: 'rgba(228, 112, 58, 0.28)',
  ...sharedAccents,
  warmForeground: '#C2562A',
  gold: '#C9A227',
  goldSoft: '#D4AF37',
};

export type ColorTokens = ReturnType<typeof withAliases>;

export function buildColors(scheme: ColorSchemeName): ColorTokens {
  return withAliases(scheme === 'light' ? lightSemantic : darkSemantic);
}

export type GradientTokens = {
  hero: readonly [string, string];
  emberHairline: readonly [string, string, string];
  heroScrim: readonly [string, string, string];
  fadingRule: readonly [string, string, string, string];
  gold: readonly [string, string];
  inviter: readonly [string, string];
  vendre: readonly [string, string];
};

export function buildGradients(scheme: ColorSchemeName, c: ColorTokens): GradientTokens {
  if (scheme === 'light') {
    return {
      hero: ['#FDEDE3', c.bgBase],
      emberHairline: ['transparent', c.accent, 'transparent'],
      heroScrim: ['rgba(253, 237, 227, 0.15)', 'rgba(248, 239, 228, 0.35)', c.bgBase],
      fadingRule: ['transparent', 'rgba(228, 112, 58, 0.35)', 'rgba(228, 112, 58, 0.35)', 'transparent'],
      gold: ['#E8C547', '#C9A227'],
      inviter: ['#FDEDE3', c.bgBase],
      vendre: ['#D4F0EC', c.bgBase],
    };
  }
  return {
    hero: [c.bgSecondary, c.bgBase],
    emberHairline: ['transparent', c.accent, 'transparent'],
    heroScrim: ['rgba(11,14,19,0.15)', 'rgba(11,14,19,0.55)', c.bgBase],
    fadingRule: ['transparent', c.border, c.border, 'transparent'],
    gold: ['#E8C547', '#C9A227'],
    inviter: ['#1A1028', '#0C0A09'],
    vendre: ['#0F172A', '#080808'],
  };
}

const initial = buildColors('dark');

/**
 * API publique `colors` — objet vivant, mis à jour au changement de thème.
 * Ne pas figer via `as const` : le chrome clair/sombre mutile ces tokens.
 */
export const colors: ColorTokens = { ...initial };

export const gradients: GradientTokens = { ...buildGradients('dark', initial) };

export const palettes = {
  dark: buildColors('dark'),
  light: buildColors('light'),
} as const;

export function isLightCanvas(): boolean {
  return colors.bgBase !== darkSemantic.bgBase;
}

export function applyColorTokens(scheme: ColorSchemeName): void {
  const next = buildColors(scheme);
  Object.assign(colors, next);
  Object.assign(gradients, buildGradients(scheme, next));
}
