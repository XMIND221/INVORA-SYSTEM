// INVORA — Cinematic Success Reveal (écran « Publié »)
// À fusionner dans apps/mobile/design/motion-system.ts (sans modifier les presets existants).
import { Easing } from 'react-native';

export const PUBLISH_SUCCESS_COLORS = {
  ink: '#0B0E13',
  ivory: '#F3EEE6',
  copper: '#D98A4A',
  copperLight: '#E8B58A',
  beam: '#F3E2CD',
} as const;

export const PUBLISH_SUCCESS_EASING = {
  out: Easing.out(Easing.cubic),
  outExp: Easing.out(Easing.exp),
  inOut: Easing.inOut(Easing.cubic),
};

export const PUBLISH_SUCCESS_TOP = {
  name: 'publish-success-top',
  total: 2000, // ms, joué une seule fois
  spring: { damping: 20, stiffness: 190, mass: 0.9, overshootClamping: true },
  opacityMs: 320,
  steps: {
    badge: { delay: 620, fromY: -28 },
    title: { delay: 720, fromY: -16 },
    primary: { delay: 800, fromY: -12 },
    pilot: { delay: 880, fromY: -10 },
  },
  check: { delay: 760, duration: 260 },
  passage: { hapticAt: 500 },
  progress: { appear: [120, 420], fill: [980, 1480], lit: [1420, 1560], pulse: [1440, 1900] },
} as const;
