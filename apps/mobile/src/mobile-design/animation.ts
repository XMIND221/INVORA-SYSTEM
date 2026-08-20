/**
 * Motion Event OS + durées Braise (package invora-theme/tokens/motion.json).
 */
export const animation = {
  /** Legacy */
  fast: 150,
  normal: 250,
  slow: 400,
  spring: { damping: 18, stiffness: 200 },
  tabScale: 1.08,

  /** Package durations */
  instant: 90,
  press: 120,
  state: 180,
  enter: 240,
  screen: 320,
  verdict: 420,
  celebrate: 640,
} as const;

export const motion = animation;
