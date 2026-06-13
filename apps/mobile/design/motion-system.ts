/**
 * INVORA Motion System — transitions premium (création · hub · wallet · scanner · supports)
 * Aucune animation gadget : courbes fluides, timing Apple-like.
 */

export type MotionPreset =
  | 'creation-elegant'
  | 'creation-soft'
  | 'creation-playful'
  | 'creation-corporate'
  | 'creation-energetic'
  | 'hub-enter'
  | 'wallet-reveal'
  | 'scanner-pulse'
  | 'support-morph'
  | 'publish-reveal'
  | 'card-enter';

/** Durées canoniques — une seule source de vérité */
export const MOTION_DURATION = {
  instant: 120,
  fast: 280,
  normal: 380,
  slow: 520,
  reveal: 640,
} as const;

/** Courbes RN Animated (approximation Apple ease-out) */
export const MOTION_EASING = {
  standard: { tension: 180, friction: 22 },
  soft: { tension: 160, friction: 24 },
  snappy: { tension: 240, friction: 18 },
  reveal: { tension: 140, friction: 20 },
} as const;

export type MotionSpec = {
  duration: number;
  delay: number;
  translateY: number;
  scale: number;
  opacity: number;
  spring: { damping: number; stiffness: number };
};

const BASE = { spring: { damping: 22, stiffness: 180 } };

export const MOTION_PRESETS: Record<MotionPreset, MotionSpec> = {
  'creation-elegant': { duration: 480, delay: 0, translateY: 16, scale: 0.98, opacity: 0, ...BASE },
  'creation-soft': { duration: 400, delay: 40, translateY: 12, scale: 0.99, opacity: 0, ...BASE },
  'creation-playful': { duration: 360, delay: 0, translateY: 20, scale: 0.96, opacity: 0, spring: { damping: 16, stiffness: 220 } },
  'creation-corporate': { duration: 320, delay: 0, translateY: 8, scale: 1, opacity: 0, spring: { damping: 24, stiffness: 200 } },
  'creation-energetic': { duration: 300, delay: 0, translateY: 24, scale: 0.94, opacity: 0, spring: { damping: 14, stiffness: 240 } },
  'hub-enter': { duration: 380, delay: 60, translateY: 10, scale: 0.99, opacity: 0, ...BASE },
  'wallet-reveal': { duration: 520, delay: 80, translateY: 28, scale: 0.97, opacity: 0, spring: { damping: 20, stiffness: 160 } },
  'scanner-pulse': { duration: 280, delay: 0, translateY: 0, scale: 1.02, opacity: 0.9, spring: { damping: 12, stiffness: 280 } },
  'support-morph': { duration: 350, delay: 0, translateY: 6, scale: 1, opacity: 0, spring: { damping: 26, stiffness: 190 } },
  'publish-reveal': { duration: MOTION_DURATION.reveal, delay: 80, translateY: 32, scale: 0.92, opacity: 0, spring: MOTION_EASING.reveal },
  'card-enter': { duration: MOTION_DURATION.normal, delay: 0, translateY: 12, scale: 0.98, opacity: 0, spring: MOTION_EASING.standard },
};

export const FLOW_MOTION = {
  creation: 'creation-elegant' as MotionPreset,
  hub: 'hub-enter' as MotionPreset,
  wallet: 'wallet-reveal' as MotionPreset,
  scanner: 'scanner-pulse' as MotionPreset,
  supports: 'support-morph' as MotionPreset,
  publish: 'publish-reveal' as MotionPreset,
  card: 'card-enter' as MotionPreset,
} as const;

export function motionForPreset(preset: MotionPreset): MotionSpec {
  return MOTION_PRESETS[preset] ?? MOTION_PRESETS['creation-elegant'];
}
