/**
 * Spacing Event OS (clés historiques) + échelle / sémantique Braise.
 * Les valeurs xs–xxl ne changent pas pour éviter un décalage massif hors Phase 1.
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,

  /** Échelle 4-based package */
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,

  /** Sémantique package */
  screenGutter: 20,
  screenTopAfterHeader: 16,
  sectionGap: 32,
  sectionHeaderToContent: 12,
  cardPadding: 16,
  cardPaddingLarge: 20,
  cardGap: 12,
  listRowVertical: 14,
  inlineGap: 8,
  iconLabelGap: 8,
  ctaBlockBottom: 24,
  bottomSheetPadding: 20,
  safeAreaBottomExtra: 8,
  touchMinTarget: 44,
} as const;
