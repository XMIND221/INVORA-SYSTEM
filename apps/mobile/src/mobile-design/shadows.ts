import { ViewStyle } from 'react-native';
import { colors, isLightCanvas, type ColorSchemeName } from './colors';

export function glowShadow(accent: string): ViewStyle {
  const light = isLightCanvas();
  return {
    shadowColor: accent,
    shadowOffset: { width: 0, height: light ? 6 : 4 },
    shadowOpacity: light ? 0.22 : 0.35,
    shadowRadius: light ? 18 : 20,
    elevation: light ? 6 : 10,
  };
}

function buildElevation(scheme: ColorSchemeName) {
  const night = scheme !== 'light';
  const lift = night ? '#000' : '#C2562A';
  return {
    e0: {
      borderWidth: 0,
      elevation: 0,
    } satisfies ViewStyle,
    e1: {
      borderWidth: 1,
      borderColor: colors.border,
      elevation: 0,
    } satisfies ViewStyle,
    e2: {
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: lift,
      shadowOpacity: night ? 0.45 : 0.14,
      shadowRadius: night ? 16 : 18,
      shadowOffset: { width: 0, height: night ? 6 : 8 },
      elevation: night ? 6 : 4,
    } satisfies ViewStyle,
    e3: {
      borderWidth: 1,
      borderColor: colors.borderStrong,
      shadowColor: lift,
      shadowOpacity: night ? 0.55 : 0.16,
      shadowRadius: night ? 28 : 22,
      shadowOffset: { width: 0, height: night ? -8 : -4 },
      elevation: night ? 12 : 6,
    } satisfies ViewStyle,
    e4: {
      borderWidth: 1,
      borderColor: colors.borderStrong,
      shadowColor: lift,
      shadowOpacity: night ? 0.65 : 0.2,
      shadowRadius: night ? 48 : 28,
      shadowOffset: { width: 0, height: night ? 20 : 12 },
      elevation: night ? 20 : 8,
    } satisfies ViewStyle,
  };
}

function buildEmberGlow(): ViewStyle {
  const light = isLightCanvas();
  return {
    shadowColor: colors.accent,
    shadowOpacity: light ? 0.28 : 0.35,
    shadowRadius: light ? 20 : 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  };
}

function buildShadows(scheme: ColorSchemeName) {
  const night = scheme !== 'light';
  const lift = night ? '#000' : '#C2562A';
  const elevation = buildElevation(scheme);
  const ember = buildEmberGlow();
  return {
    ...elevation,
    emberGlow: ember,
    card: {
      shadowColor: lift,
      shadowOffset: { width: 0, height: night ? 8 : 6 },
      shadowOpacity: night ? 0.35 : 0.12,
      shadowRadius: night ? 16 : 14,
      elevation: night ? 8 : 4,
    } satisfies ViewStyle,
    nav: {
      shadowColor: lift,
      shadowOffset: { width: 0, height: night ? -4 : -6 },
      shadowOpacity: night ? 0.4 : 0.14,
      shadowRadius: night ? 12 : 16,
      elevation: night ? 12 : 8,
    } satisfies ViewStyle,
    sheet: {
      shadowColor: lift,
      shadowOffset: { width: 0, height: night ? -8 : -6 },
      shadowOpacity: night ? 0.5 : 0.16,
      shadowRadius: night ? 24 : 20,
      elevation: night ? 16 : 8,
    } satisfies ViewStyle,
  };
}

/** Niveaux d’élévation package Braise */
export const elevation = buildElevation('dark');

export const emberGlow: ViewStyle = buildEmberGlow();

export const shadows = buildShadows('dark');

export function rebuildShadows(scheme: ColorSchemeName): void {
  const nextElevation = buildElevation(scheme);
  Object.assign(elevation, nextElevation);
  Object.assign(emberGlow, buildEmberGlow());
  Object.assign(shadows, buildShadows(scheme));
}
