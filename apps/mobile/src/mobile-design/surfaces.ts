import { ViewStyle } from 'react-native';
import { colors } from './colors';

function buildSurfaces() {
  return {
    glass: {
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
    } satisfies ViewStyle,
    elevated: {
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.borderStrong,
    } satisfies ViewStyle,
    base: {
      backgroundColor: colors.bgBase,
    } satisfies ViewStyle,
    surface: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    } satisfies ViewStyle,
    accentGlow: (accent: string): ViewStyle => ({
      shadowColor: accent,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.45,
      shadowRadius: 24,
      elevation: 12,
    }),
    accentGlowSoft: (accent: string): ViewStyle => ({
      backgroundColor: `${accent}12`,
      borderWidth: 1,
      borderColor: `${accent}33`,
    }),
  };
}

export const surfaces = buildSurfaces();

export function rebuildSurfaces(): void {
  const next = buildSurfaces();
  surfaces.glass = next.glass;
  surfaces.elevated = next.elevated;
  surfaces.base = next.base;
  surfaces.surface = next.surface;
}
