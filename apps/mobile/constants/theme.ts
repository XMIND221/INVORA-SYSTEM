/** Re-export design system — palette Event OS canonique. */
export {
  colors,
  gradients,
  spacing,
  radius,
  shadows,
  fonts,
  typography,
  animation,
} from '@/src/mobile-design';

/** @deprecated utiliser typography.monoCaps via label */
export const monoCaps = {
  fontSize: 10,
  letterSpacing: 2.5,
  textTransform: 'uppercase' as const,
};
