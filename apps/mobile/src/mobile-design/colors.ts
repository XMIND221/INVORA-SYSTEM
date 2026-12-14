/**
 * Thèmes INVORA (logo final, décembre 2026) — aucun or, aucun chrome.
 *
 * Deux univers, choisis par l'espace actif (plus de bascule clair/sombre) :
 * - « light » = espace ORGANISATEUR : Pierre & Améthyste — clair légèrement
 *   sombré, encre du logo #12151B, améthyste #7C689C, jade profond.
 * - « dark » = espace VISITEUR : Nuit améthyste — nuit violette profonde,
 *   lavande, jade clair.
 * Les noms de jetons « gold* » restent pour compatibilité : ils pointent
 * désormais vers l'améthyste / la lavande.
 * Les palettes ADN Mother Cards restent hors de ce fichier.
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
  amethyste: {
    100: '#EEEAF6',
    200: '#DCD4E8',
    300: '#CFC3FA',
    400: '#B9A6F7',
    500: '#9D88E6',
    600: '#7C689C',
    700: '#6B5891',
    800: '#54436F',
    900: '#2A2344',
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
  gold: '#B9A6F7',
  goldSoft: '#9D88E6',
  vendre: '#3B82F6',
  vendreSoft: '#6B8EFF',
  whatsapp: '#25D366',
  /** Boutons d’action — mats, sans reflet (surchargés par chaque thème). */
  button: '#E9E3F7',
  buttonText: '#16131F',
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
  button: string;
  buttonText: string;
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

/** Espace VISITEUR — Nuit améthyste. */
const darkSemantic = {
  bgBase: '#100F17',
  bgSecondary: '#15131F',
  surface: '#1C1A28',
  surfaceElevated: '#242133',
  surfaceRaised: '#242133',
  surfaceInteractive: '#2C2940',
  surfaceInverse: '#EEEAF4',
  border: '#332F47',
  borderStrong: '#463F61',
  borderAccent: '#B9A6F7',
  text: '#EEEAF4',
  textPrimary: '#EEEAF4',
  textSecondary: '#B7B1C8',
  textMuted: '#9C96B0',
  textDisabled: '#5A5570',
  textOnAccent: '#16131F',
  textOnInverse: '#16131F',
  accent: '#B9A6F7',
  accentHover: '#CFC3FA',
  accentPressed: '#9D88E6',
  accentSubtle: '#2A2344',
  accentText: '#CFC3FA',
  accentSecondary: '#6FC7B4',
  accent2: '#6FC7B4',
  accent2Subtle: '#12302B',
  accent2Text: '#A5E3D5',
  success: '#5CCB98',
  successSubtle: '#123024',
  warning: '#E09A6B',
  warningSubtle: '#352217',
  danger: '#EF6F66',
  error: '#EF6F66',
  errorSubtle: '#3A1717',
  info: '#8FB3E6',
  infoSubtle: '#18243A',
  scannerValidBg: '#0F2A24',
  scannerValidInk: '#7EE0C3',
  scannerDeniedBg: '#3E1512',
  scannerDeniedInk: '#FF9384',
  scrim: 'rgba(8,7,12,0.72)',
  skeleton: '#242133',
  skeletonHighlight: '#2C2940',
  glass: 'rgba(36, 33, 51, 0.86)',
  glassBorder: 'rgba(220, 211, 250, 0.14)',
  ...sharedAccents,
  gold: '#B9A6F7',
  goldSoft: '#9D88E6',
  button: '#E9E3F7',
  buttonText: '#16131F',
};

/** Espace ORGANISATEUR — Pierre & Améthyste (clair doux, jamais blanc pur). */
const lightSemantic = {
  bgBase: '#E7E3DC',
  bgSecondary: '#DDD8CF',
  surface: '#F2EFE9',
  surfaceElevated: '#F8F6F1',
  surfaceRaised: '#F2EFE9',
  surfaceInteractive: '#D6D0C5',
  surfaceInverse: '#12151B',
  border: '#CBC4B8',
  borderStrong: '#A9A194',
  borderAccent: '#6B5891',
  text: '#12151B',
  textPrimary: '#12151B',
  textSecondary: '#3D404C',
  textMuted: '#565967',
  textDisabled: '#8E8C93',
  textOnAccent: '#FFFFFF',
  textOnInverse: '#F2EFE9',
  accent: '#6B5891',
  accentHover: '#7C689C',
  accentPressed: '#54436F',
  accentSubtle: '#DCD4E8',
  accentText: '#54436F',
  accentSecondary: '#2E6E63',
  accent2: '#2E6E63',
  accent2Subtle: '#CFE3DD',
  accent2Text: '#1F5249',
  success: '#2C7A55',
  successSubtle: '#D3E8DC',
  warning: '#A2552E',
  warningSubtle: '#F0DACB',
  danger: '#A8352E',
  error: '#A8352E',
  errorSubtle: '#F3D5D1',
  info: '#3C5F8A',
  infoSubtle: '#D5DFEC',
  scannerValidBg: '#0F2A24',
  scannerValidInk: '#7EE0C3',
  scannerDeniedBg: '#3E1512',
  scannerDeniedInk: '#FF9384',
  scrim: 'rgba(18, 21, 27, 0.5)',
  skeleton: '#DDD8CF',
  skeletonHighlight: '#F2EFE9',
  glass: 'rgba(242, 239, 233, 0.92)',
  glassBorder: 'rgba(169, 161, 148, 0.55)',
  ...sharedAccents,
  gold: '#6B5891',
  goldSoft: '#B9A6F7',
  button: '#2B2340',
  buttonText: '#F4F1EA',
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
      hero: [c.bgSecondary, c.bgBase],
      emberHairline: ['transparent', c.accent, 'transparent'],
      heroScrim: ['rgba(18,21,27,0.12)', 'rgba(18,21,27,0.52)', 'rgba(18,21,27,0.88)'],
      fadingRule: ['transparent', 'rgba(107, 88, 145, 0.35)', 'rgba(107, 88, 145, 0.35)', 'transparent'],
      gold: ['#7C689C', '#54436F'],
      inviter: [c.bgSecondary, c.bgBase],
      vendre: [c.bgSecondary, c.bgBase],
    };
  }
  return {
    hero: [c.bgSecondary, c.bgBase],
    emberHairline: ['transparent', c.accent, 'transparent'],
    heroScrim: ['rgba(16,15,23,0.15)', 'rgba(16,15,23,0.55)', c.bgBase],
    fadingRule: ['transparent', c.border, c.border, 'transparent'],
    gold: ['#CFC3FA', '#9D88E6'],
    inviter: ['#1C1630', '#100F17'],
    vendre: ['#141A2C', '#100F17'],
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
