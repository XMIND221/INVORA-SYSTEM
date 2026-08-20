import { colors, fonts, gradients, radius, spacing } from '@/constants/theme';

export const invoraTheme = {
  colors: {
    ...colors,
    accentInviter: colors.gold,
    accentInviterSoft: colors.goldSoft,
    accentVendre: colors.vendre,
    accentVendreSoft: colors.vendreSoft,
  },
  gradients,
  fonts,
  radius,
  spacing,
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  glowGold: {
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 32,
    elevation: 12,
  },
  glowBlue: {
    shadowColor: colors.vendre,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 32,
    elevation: 12,
  },
} as const;

export type ShellBg = 'default' | 'inviter' | 'vendre' | 'hero';

export function shellGradient(bg: ShellBg): readonly [string, string] | null {
  if (bg === 'inviter') return gradients.inviter;
  if (bg === 'vendre') return gradients.vendre;
  if (bg === 'hero') return gradients.hero;
  return null;
}
