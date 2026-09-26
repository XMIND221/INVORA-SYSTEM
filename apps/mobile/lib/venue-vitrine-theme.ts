/**
 * Tokens vitrine établissement — ambiance alignée Braise (SSOT).
 * Getters live → suit le thème ; typo = Manrope / Space Grotesk.
 */

import { colors, fonts } from '@/constants/theme';

export const VITRINE = {
  get bg() {
    return colors.bgBase;
  },
  get bgDeep() {
    return colors.bgSecondary;
  },
  get surface() {
    return colors.surface;
  },
  get surface2() {
    return colors.surfaceElevated;
  },
  get line() {
    return colors.border;
  },
  get lineStrong() {
    return colors.borderStrong;
  },
  get text() {
    return colors.textPrimary;
  },
  get text2() {
    return colors.textSecondary;
  },
  get muted() {
    return colors.textMuted;
  },
  get muted2() {
    return colors.textDisabled;
  },
  get accent() {
    return colors.gold;
  },
  get accentText() {
    return colors.goldSoft;
  },
  get accentSoft() {
    return colors.accentSubtle;
  },
  get accentPress() {
    return `${colors.gold}33`;
  },
  get accentDeep() {
    return colors.accentPressed;
  },
  get success() {
    return colors.success;
  },
  get successText() {
    return colors.accent2Text;
  },
  get warning() {
    return colors.warning;
  },
  get pierre() {
    return colors.bgSecondary;
  },
  get veil() {
    return colors.scrim;
  },
} as const;

/** Galerie vitrine — backend accepte jusqu’à 8, UI plafonnée à 6. */
export const VITRINE_GALLERY_MAX = 6;

/** Alias Braise — titres display, UI Manrope. */
export const vitrineFonts = {
  serif: fonts.displaySemiBold,
  ui: fonts.sans,
  uiMedium: fonts.sansMedium,
  uiSemiBold: fonts.sansSemiBold,
  uiBold: fonts.sansBold,
} as const;

export const atmospherePage = {
  get top(): readonly [string, string] {
    return [`${colors.gold}22`, 'transparent'];
  },
  get bottom(): readonly [string, string] {
    return ['transparent', colors.bgSecondary];
  },
  get base(): readonly [string, string, string] {
    return [colors.bgSecondary, colors.bgBase, colors.bgBase];
  },
};
