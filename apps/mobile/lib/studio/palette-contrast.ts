import type { InvoraKitPalette } from '@/lib/kits/meta';
import type { ContrastMode } from '@/lib/studio/ambiance-catalog';

export type PaletteBgRole = 'surface' | 'primary' | 'accent' | 'ink';

const FALLBACK_LIGHT = '#FAFAF8';
const FALLBACK_DARK = '#14120F';

function normalizeHex(hex: string): string | null {
  const h = hex.trim().replace('#', '');
  if (h.length === 3) {
    return `#${h[0]}${h[0]}${h[1]}${h[1]}${h[2]}${h[2]}`.toUpperCase();
  }
  if (h.length >= 6) return `#${h.slice(0, 6)}`.toUpperCase();
  return null;
}

function parseRgb(hex: string): { r: number; g: number; b: number } {
  const n = normalizeHex(hex);
  if (!n) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(n.slice(1, 3), 16),
    g: parseInt(n.slice(3, 5), 16),
    b: parseInt(n.slice(5, 7), 16),
  };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = parseRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function ensureReadable(fg: string, bg: string, minRatio = 4.5): string {
  if (contrastRatio(fg, bg) >= minRatio) return fg;
  const light = contrastRatio(FALLBACK_LIGHT, bg);
  const dark = contrastRatio(FALLBACK_DARK, bg);
  if (light >= dark) {
    if (light >= minRatio) return FALLBACK_LIGHT;
    if (dark >= minRatio) return FALLBACK_DARK;
    return FALLBACK_LIGHT;
  }
  if (dark >= minRatio) return FALLBACK_DARK;
  if (light >= minRatio) return FALLBACK_LIGHT;
  return dark >= light ? FALLBACK_DARK : FALLBACK_LIGHT;
}

function bestOnBackground(bg: string, candidates: string[], minRatio = 4.5): string {
  for (const c of candidates) {
    if (c && contrastRatio(c, bg) >= minRatio) return c;
  }
  return ensureReadable(candidates.find(Boolean) ?? FALLBACK_DARK, bg, minRatio);
}

/** Calcule des couleurs de texte lisibles pour chaque fond (surface, primary, accent, ink). */
export function resolveStudioPalette(
  packed: InvoraKitPalette,
  contrastMode: ContrastMode = 'mixed',
): InvoraKitPalette {
  const { primary, accent, surface, text, ink } = packed;

  const lightCandidate = contrastMode === 'dark' ? FALLBACK_LIGHT : surface;
  const darkCandidate = contrastMode === 'light' ? FALLBACK_DARK : ink;

  const onSurface = bestOnBackground(surface, [ink, text, darkCandidate, FALLBACK_DARK, FALLBACK_LIGHT], 4.5);
  const onPrimary = bestOnBackground(primary, [surface, ink, text, lightCandidate, FALLBACK_LIGHT, FALLBACK_DARK]);
  const onAccent = bestOnBackground(accent, [ink, surface, text, lightCandidate, FALLBACK_LIGHT, FALLBACK_DARK]);
  const onInk = bestOnBackground(ink, [surface, text, lightCandidate, FALLBACK_LIGHT, FALLBACK_DARK]);

  const metaText = bestOnBackground(surface, [text, onSurface, FALLBACK_DARK, FALLBACK_LIGHT]);
  const resolvedText =
    contrastRatio(metaText, ink) >= 4.5 ? metaText : bestOnBackground(ink, [onInk, surface, FALLBACK_LIGHT]);

  const titleInk = bestOnBackground(surface, [ink, onSurface, FALLBACK_DARK, FALLBACK_LIGHT], 7);

  return {
    ...packed,
    text: resolvedText,
    ink: titleInk,
    onSurface,
    onPrimary,
    onAccent,
    onInk,
  };
}

/** Couleur de texte adaptée au fond sur lequel elle est posée. */
export function paletteOn(
  palette: InvoraKitPalette,
  bg: PaletteBgRole,
  preferTitle = false,
): string {
  switch (bg) {
    case 'primary':
      return (
        palette.onPrimary ??
        ensureReadable(preferTitle ? palette.ink : palette.text, palette.primary)
      );
    case 'accent':
      return (
        palette.onAccent ??
        ensureReadable(preferTitle ? palette.ink : palette.text, palette.accent)
      );
    case 'ink':
      return palette.onInk ?? ensureReadable(palette.surface, palette.ink);
    case 'surface':
    default:
      return preferTitle
        ? (palette.onSurface ?? palette.ink ?? palette.text)
        : (palette.onSurface ?? palette.text);
  }
}

/** Accent décoratif lisible sur un fond donné (labels, séparateurs). */
export function accentOn(palette: InvoraKitPalette, bg: PaletteBgRole): string {
  if (contrastRatio(palette.accent, palette[bg]) >= 3) return palette.accent;
  return paletteOn(palette, bg);
}

/** Rôles de texte pré-résolus pour les layouts kits. */
export function layoutPaletteRoles(palette: InvoraKitPalette) {
  const on = (bg: PaletteBgRole, title = false) => paletteOn(palette, bg, title);
  return {
    on,
    acc: (bg: PaletteBgRole) => accentOn(palette, bg),
    meta: on('surface'),
    title: on('surface', true),
    onPrimary: on('primary'),
    onAccent: on('accent'),
    onInk: on('ink'),
  };
}
