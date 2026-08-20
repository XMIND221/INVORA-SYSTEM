/**
 * Radius Event OS (clés historiques inchangées) + tokens Braise (arch, card, modal…).
 * Ne pas écraser sm/md/lg historiques — les composants Phase 2 consommeront arch / card.
 */
export const radius = {
  /** Event OS legacy */
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,

  /** Échelle package (noms non collisionnels avec legacy sm/md) */
  xs: 4,
  packageSm: 8,
  packageMd: 12,
  packageLg: 16,
  card: 20,
  modal: 24,
  sheet: 28,

  /** Signature INVORA — silhouette porte */
  arch: {
    topLeft: 24,
    topRight: 24,
    bottomLeft: 10,
    bottomRight: 10,
  },
} as const;
