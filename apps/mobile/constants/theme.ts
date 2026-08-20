import '@/lib/theme-store';

/** Re-export design system — palette INVORA Braise + alias Event OS. */
export {
  colors,
  gradients,
  ramps,
  palettes,
  createThemedStyles,
  spacing,
  radius,
  shadows,
  glowShadow,
  elevation,
  emberGlow,
  surfaces,
  fonts,
  typography,
  typeScale,
  animation,
  motion,
} from '@/src/mobile-design';

/** @deprecated utiliser typography.overline / typeScale.overline */
export const monoCaps = {
  fontSize: 10,
  letterSpacing: 2.5,
  textTransform: 'uppercase' as const,
};
