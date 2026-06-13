import { colors } from './colors';

export const fonts = {
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  serif: 'PlayfairDisplay_400Regular',
  serifItalic: 'PlayfairDisplay_400Regular_Italic',
} as const;

export const typography = {
  eyebrow: {
    fontSize: 10,
    letterSpacing: 2.8,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
  pageTitle: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.4,
    fontFamily: fonts.sans,
    fontWeight: '300' as const,
    color: colors.foreground,
  },
  serifTitle: {
    fontSize: 26,
    lineHeight: 30,
    fontFamily: fonts.serifItalic,
    color: colors.foreground,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: fonts.sans,
    color: colors.foreground,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.sans,
    color: colors.mutedForeground,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
} as const;
