/**
 * Palette INVORA Braise — chrome global (Event OS).
 * Source : package invora-theme (theme.json / tokens/colors.json).
 *
 * Les palettes ADN Mother Cards restent hors de ce fichier.
 * Les tokens scanner* alimentent le verdict plein écran (palette dédiée, hors Braise/Lagune).
 */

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

const braiseSemantic = {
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
  /** Tokens scanner — réservés phases ultérieures, non branchés UI ici */
  scannerValidBg: '#0F3A2C',
  scannerValidInk: '#7BE8AE',
  scannerDeniedBg: '#3E1512',
  scannerDeniedInk: '#FF9384',
  scrim: 'rgba(6,8,11,0.72)',
  skeleton: '#1D232E',
  skeletonHighlight: '#252C39',
  /** Fond QR — exception lisibilité scanner (jamais teinté) */
  qrCanvas: '#FFFFFF',
} as const;

/**
 * API publique `colors` — Braise + alias Event OS pour ne pas casser les imports existants.
 */
export const colors = {
  ...braiseSemantic,

  /** Chrome alias Event OS → Braise */
  background: braiseSemantic.bgBase,
  card: braiseSemantic.surface,
  foreground: braiseSemantic.textPrimary,
  mutedForeground: braiseSemantic.textSecondary,
  primary: braiseSemantic.textPrimary,
  primaryForeground: braiseSemantic.bgBase,
  surface2: braiseSemantic.surfaceRaised,
  surface3: braiseSemantic.surfaceInteractive,
  accentForeground: braiseSemantic.textOnAccent,
  destructive: braiseSemantic.error,
  glass: 'rgba(29, 35, 46, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.12)',
  bg: braiseSemantic.bgBase,
  muted: braiseSemantic.textMuted,

  /**
   * Accents de parcours / univers (hors chrome Braise).
   * Conservés pour Mother Cards, Inviter/Vendre, WhatsApp — ne pas confondre avec l’accent marque.
   */
  warmForeground: '#FFF8EE',
  gold: '#D4AF37',
  goldSoft: '#E8C547',
  vendre: '#3B82F6',
  vendreSoft: '#6B8EFF',
  whatsapp: '#25D366',
} as const;

export const gradients = {
  hero: [braiseSemantic.bgSecondary, braiseSemantic.bgBase] as const,
  /** Dégradé filet braise (extrémités transparentes côté RN via LinearGradient) */
  emberHairline: ['transparent', braiseSemantic.accent, 'transparent'] as const,
  heroScrim: ['rgba(11,14,19,0.15)', 'rgba(11,14,19,0.55)', braiseSemantic.bgBase] as const,
  fadingRule: ['transparent', braiseSemantic.border, braiseSemantic.border, 'transparent'] as const,
  /** Univers legacy — non Braise */
  gold: ['#E8C547', '#C9A227'] as const,
  inviter: ['#1A1028', '#0C0A09'] as const,
  vendre: ['#0F172A', '#080808'] as const,
} as const;
