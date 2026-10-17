// INVORA — motion tokens (référence de conception). Adapter les imports au projet.
import { Easing } from 'react-native-reanimated';

export const ease = {
  out: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  exit: Easing.bezier(0.4, 0, 1, 1),
};

export const spring = {
  soft: { damping: 20, stiffness: 190, mass: 1 },
  firm: { damping: 26, stiffness: 380, mass: 1 },
} as const;

export const dur = {
  press: 90,
  micro: 180,
  step: 260,
  progress: 280,
  scanNo: 320,
  scanOk: 420,
  publish: 640,
  claim: 760,
  pass: 820,
  reducedFade: 150,
} as const;

export const stagger = { publish: 100, claimInfo: 60, reduced: 40 } as const;

export const dist = { enterY: 16, step: 24, nudge: 8, tiltDeg: 8 } as const;

export const motionColor = {
  night: '#0B0E13',
  ivory: '#F4EFE6',
  copper: '#D98A4A',
  ember: '#E4703A',
  gold: '#D4AF37',
  okBg: '#17834F',
  ok: '#22C27A',
  noBg: '#C6363C',
  warn: '#F2A33A',
  neutral: '#151922',
} as const;
