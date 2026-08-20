import { colors } from './colors';

/**
 * Typographie INVORA Braise.
 * Display = Bricolage Grotesque · UI = Manrope · Mono = IBM Plex Mono.
 * Playfair / Inter restent chargés pour ADN Mother Cards et alias legacy.
 */
export const fonts = {
  /** UI (Manrope) — alias Event OS `sans*` */
  sans: 'Manrope_400Regular',
  sansMedium: 'Manrope_500Medium',
  sansSemiBold: 'Manrope_600SemiBold',
  sansBold: 'Manrope_700Bold',
  ui: 'Manrope_400Regular',
  uiMedium: 'Manrope_500Medium',
  uiSemiBold: 'Manrope_600SemiBold',
  uiBold: 'Manrope_700Bold',

  /** Display (Bricolage Grotesque) */
  display: 'BricolageGrotesque_700Bold',
  displaySemiBold: 'BricolageGrotesque_600SemiBold',
  displayMedium: 'BricolageGrotesque_500Medium',

  /** Mono (IBM Plex Mono) — donnée officielle */
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
  monoSemiBold: 'IBMPlexMono_600SemiBold',

  /**
   * Serif legacy — ADN Mother Cards / titres Event OS encore branchés dessus.
   * Ne pas remplacer par Braise sans migration Mother Cards.
   */
  serif: 'PlayfairDisplay_400Regular',
  serifItalic: 'PlayfairDisplay_400Regular_Italic',

  /** Inter — filet de secours / packs qui référencent encore Inter_* */
  inter: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemiBold: 'Inter_600SemiBold',
} as const;

/** Échelle sémantique package invora-theme */
export const typeScale = {
  display: {
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.7,
    fontFamily: fonts.display,
    color: colors.textPrimary,
  },
  h1: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
    fontFamily: fonts.displaySemiBold,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.25,
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.1,
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: fonts.ui,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: fonts.ui,
    color: colors.textSecondary,
  },
  label: {
    fontSize: 13,
    lineHeight: 16,
    fontFamily: fonts.uiSemiBold,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 0.2,
    fontFamily: fonts.uiMedium,
    color: colors.textMuted,
  },
  overline: {
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 1.3,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.monoSemiBold,
    color: colors.textMuted,
  },
  price: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
    fontFamily: fonts.monoSemiBold,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  priceSmall: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: fonts.monoMedium,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  kpi: {
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: -0.6,
    fontFamily: fonts.display,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  ticketTitle: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    fontFamily: fonts.displaySemiBold,
    color: colors.textPrimary,
  },
  accessCode: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 2.2,
    fontFamily: fonts.monoMedium,
    color: colors.textPrimary,
  },
  verdict: {
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -0.8,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.display,
    color: colors.textPrimary,
  },
};

/**
 * Styles Event OS existants — branchés sur Manrope/Braise quand c’est du chrome UI,
 * Playfair conservé pour serifTitle / sectionTitle (ADN contenu).
 */
export const typography = {
  ...typeScale,
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
  pageTitle: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.4,
    fontFamily: fonts.displaySemiBold,
    color: colors.foreground,
  },
  serifTitle: {
    fontSize: 26,
    lineHeight: 30,
    fontFamily: fonts.serifItalic,
    color: colors.foreground,
  },
  body: typeScale.body,
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fonts.sans,
    color: colors.mutedForeground,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.4,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
  displayNumber: {
    fontSize: 28,
    lineHeight: 32,
    fontFamily: fonts.displaySemiBold,
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  /** Titre de section Accueil — Playfair italic (ADN Event OS / contenu) */
  sectionTitle: {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: fonts.serifItalic,
    color: colors.foreground,
  },
};

export function rebuildTypography(): void {
  const ink = colors.textPrimary;
  const secondary = colors.textSecondary;
  const muted = colors.textMuted;
  const fg = colors.foreground;
  const mutedFg = colors.mutedForeground;

  typeScale.display.color = ink;
  typeScale.h1.color = ink;
  typeScale.h2.color = ink;
  typeScale.h3.color = ink;
  typeScale.body.color = ink;
  typeScale.bodySmall.color = secondary;
  typeScale.label.color = secondary;
  typeScale.caption.color = muted;
  typeScale.overline.color = muted;
  typeScale.price.color = ink;
  typeScale.priceSmall.color = ink;
  typeScale.kpi.color = ink;
  typeScale.ticketTitle.color = ink;
  typeScale.accessCode.color = ink;
  typeScale.verdict.color = ink;

  typography.eyebrow.color = mutedFg;
  typography.pageTitle.color = fg;
  typography.serifTitle.color = fg;
  typography.caption.color = mutedFg;
  typography.label.color = mutedFg;
  typography.displayNumber.color = fg;
  typography.sectionTitle.color = fg;
}
