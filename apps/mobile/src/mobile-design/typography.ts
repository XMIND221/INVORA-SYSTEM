import { colors, isLightCanvas } from './colors';

/**
 * Typographie INVORA Braise — écho léger du wordmark logo.
 * Display = Space Grotesk (géométrique, large comme INVORA) · UI = Manrope · Mono = IBM Plex.
 * Playfair / Inter restent pour ADN Mother Cards et alias legacy.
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

  /** Display — Space Grotesk (même famille géométrique que le logo) */
  display: 'SpaceGrotesk_700Bold',
  displaySemiBold: 'SpaceGrotesk_600SemiBold',
  displayMedium: 'SpaceGrotesk_400Regular',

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

/** Échelle sémantique — tracking légèrement ouvert (wordmark INVORA). */
export const typeScale = {
  display: {
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: 0.35,
    fontFamily: fonts.display as string,
    color: colors.textPrimary,
  },
  h1: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: 0.2,
    fontFamily: fonts.displaySemiBold as string,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: 0.15,
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: 0.1,
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.15,
    fontFamily: fonts.ui,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontSize: 13,
    lineHeight: 19,
    letterSpacing: 0.12,
    fontFamily: fonts.ui,
    color: colors.textSecondary,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    fontFamily: fonts.uiSemiBold,
    color: colors.textPrimary,
    textAlign: 'left' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.15,
    fontFamily: fonts.uiMedium,
    color: colors.textSecondary,
  },
  overline: {
    fontSize: 11,
    lineHeight: 12,
    letterSpacing: 1.8,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.monoSemiBold,
    color: colors.textMuted,
  },
  price: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.1,
    fontFamily: fonts.monoSemiBold,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  priceSmall: {
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.1,
    fontFamily: fonts.monoMedium,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  kpi: {
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: 0.2,
    fontFamily: fonts.display,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  ticketTitle: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.25,
    fontFamily: fonts.displaySemiBold as string,
    color: colors.textPrimary,
  },
  accessCode: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 2.4,
    fontFamily: fonts.monoMedium,
    color: colors.textPrimary,
  },
  verdict: {
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.display,
    color: colors.textPrimary,
  },
};

/**
 * Styles Event OS — chrome UI Manrope / display Space Grotesk,
 * Playfair conservé pour serifTitle / sectionTitle (ADN contenu).
 */
export const typography = {
  ...typeScale,
  eyebrow: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
  pageTitle: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: 0.25,
    fontFamily: fonts.displaySemiBold as string,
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
    letterSpacing: 0.15,
    fontFamily: fonts.sans,
    color: colors.mutedForeground,
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.6,
    fontFamily: fonts.sansMedium,
    color: colors.mutedForeground,
  },
  displayNumber: {
    fontSize: 28,
    lineHeight: 32,
    fontFamily: fonts.displaySemiBold,
    color: colors.foreground,
    letterSpacing: 0.2,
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

  /** Remplace l’entrée (évite mutation d’objets StyleSheet frozen en dev). */
  const recolor = <T extends { color?: string }>(style: T, color: string): T => ({
    ...style,
    color,
  });

  /*
   * Grands titres propres à chaque espace :
   * organisateur = Cormorant (serif noble, organique) ;
   * visiteur = Space Grotesk (géométrique, comme le mot INVORA).
   */
  const organizer = isLightCanvas();
  const titleBold = organizer ? 'Cormorant_700Bold' : fonts.display;
  const titleSemi = organizer ? 'Cormorant_700Bold' : fonts.displaySemiBold;
  const titleBoost = organizer ? 4 : 0;

  typeScale.display = { ...recolor(typeScale.display, ink), fontFamily: titleBold, fontSize: 34 + titleBoost, lineHeight: 38 + titleBoost };
  typeScale.h1 = { ...recolor(typeScale.h1, ink), fontFamily: titleSemi, fontSize: 28 + titleBoost, lineHeight: 32 + titleBoost };
  typeScale.h2 = recolor(typeScale.h2, ink);
  typeScale.h3 = recolor(typeScale.h3, ink);
  typeScale.body = recolor(typeScale.body, ink);
  typeScale.bodySmall = recolor(typeScale.bodySmall, secondary);
  typeScale.label = recolor(typeScale.label, secondary);
  typeScale.caption = recolor(typeScale.caption, muted);
  typeScale.overline = recolor(typeScale.overline, muted);
  typeScale.price = recolor(typeScale.price, ink);
  typeScale.priceSmall = recolor(typeScale.priceSmall, ink);
  typeScale.kpi = recolor(typeScale.kpi, ink);
  typeScale.ticketTitle = recolor(typeScale.ticketTitle, ink);
  typeScale.accessCode = recolor(typeScale.accessCode, ink);
  typeScale.verdict = recolor(typeScale.verdict, ink);

  typography.display = typeScale.display;
  typography.h1 = typeScale.h1;
  typography.h2 = typeScale.h2;
  typography.h3 = typeScale.h3;
  typography.body = typeScale.body;
  typography.bodySmall = typeScale.bodySmall;
  typography.caption = recolor(typography.caption, mutedFg);
  typography.label = recolor(typography.label, mutedFg);
  typography.overline = typeScale.overline;
  typography.price = typeScale.price;
  typography.priceSmall = typeScale.priceSmall;
  typography.kpi = typeScale.kpi;
  typography.ticketTitle = typeScale.ticketTitle;
  typography.accessCode = typeScale.accessCode;
  typography.verdict = typeScale.verdict;
  typography.eyebrow = recolor(typography.eyebrow, mutedFg);
  typography.pageTitle = { ...recolor(typography.pageTitle, fg), fontFamily: titleSemi, fontSize: 28 + titleBoost, lineHeight: 32 + titleBoost };
  typography.serifTitle = recolor(typography.serifTitle, fg);
  typography.displayNumber = recolor(typography.displayNumber, fg);
  typography.sectionTitle = recolor(typography.sectionTitle, fg);
}
