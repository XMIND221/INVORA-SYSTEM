/**
 * Contraste texte / photo Mother Card.
 * Voile + encre adaptés au ton pack et à la luminosité estimée de la couverture.
 */

import { Platform } from 'react-native';
import {
  ensureReadable,
  relativeLuminance,
} from '@/lib/studio/palette-contrast';

export const OVERLAY_INK = '#F5F0E6';
export const OVERLAY_INK_DARK = '#1A120C';

export const OVERLAY_TEXT_SHADOW = {
  textShadowColor: 'rgba(0,0,0,0.72)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 4,
} as const;

export const OVERLAY_TEXT_SHADOW_SOFT = {
  textShadowColor: 'rgba(255,255,255,0.35)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 3,
} as const;

/** Voile sombre neutre (pas teinté thème) sous le texte. */
export const OVERLAY_VEIL_BOTTOM = [
  'transparent',
  'rgba(0,0,0,0.38)',
  'rgba(0,0,0,0.82)',
] as const;

export const OVERLAY_VEIL_FULL = [
  'rgba(0,0,0,0.55)',
  'rgba(0,0,0,0.12)',
  'rgba(0,0,0,0.45)',
  'rgba(0,0,0,0.88)',
] as const;

export type PackToneHint = 'light' | 'dark' | null | undefined;

export type MotherOverlayChrome = {
  ink: string;
  veilColors: readonly [string, string, string];
  textShadow: typeof OVERLAY_TEXT_SHADOW | typeof OVERLAY_TEXT_SHADOW_SOFT;
  /** Opacité globale du voile (0–1). */
  veilOpacity: number;
  /** Side-rail : force du noir côté texte. */
  railStrength: number;
};

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

/**
 * Luminosité de secours sans sampling pixel :
 * ton pack + palette profonde + thème.
 */
export function estimateCoverLuminanceFromHints(opts: {
  packTone?: PackToneHint;
  paletteDeepHex?: string | null;
  themeColor?: string | null;
  /** true si photo user (souvent plus claire / imprévisible) */
  userPhoto?: boolean;
}): number {
  if (opts.packTone === 'light') return 0.72;
  if (opts.packTone === 'dark') return 0.28;
  if (opts.userPhoto) return 0.58;

  const deep = opts.paletteDeepHex?.trim();
  if (deep) {
    const L = relativeLuminance(deep);
    // Deep sombre → image souvent contrastée ; remonter un peu pour voile.
    return clamp01(0.35 + L * 0.4);
  }

  const theme = opts.themeColor?.trim();
  if (theme) {
    return clamp01(relativeLuminance(theme));
  }

  return 0.48;
}

/**
 * Sampling léger web (canvas 8×8). Natif → null (heuristique).
 */
export async function sampleCoverLuminance(uri: string | null | undefined): Promise<number | null> {
  const src = uri?.trim();
  if (!src) return null;
  if (Platform.OS !== 'web') return null;
  if (typeof document === 'undefined') return null;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = document.createElement('img');
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('cover_load'));
      el.src = src;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 8;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 8, 8);
    const data = ctx.getImageData(0, 0, 8, 8).data;
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]! / 255;
      const g = data[i + 1]! / 255;
      const b = data[i + 2]! / 255;
      sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return clamp01(sum / 64);
  } catch {
    return null;
  }
}

/**
 * Chrome Mother Card lisible quel que soit le fond.
 * Photo claire → voile plus fort + encre ivoire.
 * Photo sombre → voile un peu plus léger.
 */
export function resolveMotherOverlay(opts: {
  coverLuminance?: number | null;
  packTone?: PackToneHint;
  paletteDeepHex?: string | null;
  themeColor?: string | null;
  userPhoto?: boolean;
}): MotherOverlayChrome {
  const L =
    opts.coverLuminance != null && Number.isFinite(opts.coverLuminance)
      ? clamp01(opts.coverLuminance)
      : estimateCoverLuminanceFromHints(opts);

  const bright = L >= 0.55;
  const mid = L >= 0.38 && L < 0.55;

  const railStrength = bright ? 0.94 : mid ? 0.82 : 0.68;
  const veilOpacity = bright ? 1 : mid ? 0.92 : 0.78;

  const veilColors = [
    `rgba(0,0,0,${(railStrength * 0.98).toFixed(2)})`,
    `rgba(0,0,0,${(railStrength * 0.42).toFixed(2)})`,
    'transparent',
  ] as const;

  // Encre vs voile estimé (noir ≈ L 0)
  const veilAsBg = '#0A0A0A';
  const preferred = bright || mid ? OVERLAY_INK : OVERLAY_INK;
  const ink = ensureReadable(preferred, veilAsBg, 4.5);

  return {
    ink,
    veilColors,
    textShadow: OVERLAY_TEXT_SHADOW,
    veilOpacity,
    railStrength,
  };
}

/**
 * Encre pour titres / labels sur photo.
 * Pastille thème réservée aux traits, pastilles, QR — pas au copy.
 */
export function overlayInk(_accent?: string | null): string {
  return OVERLAY_INK;
}

/**
 * Chrome secondaire (logo, mono) : ivoire si l'accent est chaud / moyen
 * (or typique des packs), sinon accent si déjà très clair.
 */
export function overlayChrome(accent: string): string {
  const L = relativeLuminance(accent);
  if (L >= 0.25 && L <= 0.82) return OVERLAY_INK;
  if (L < 0.25) return OVERLAY_INK;
  return accent;
}
