/** OKLCH → sRGB. Formule du pack Digital Pass v3 — ne pas substituer une palette hex. */

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function srgbTransfer(c: number): number {
  const sign = c < 0 ? -1 : 1;
  const abs = Math.abs(c);
  const encoded = abs <= 0.0031308 ? 12.92 * abs : 1.055 * abs ** (1 / 2.4) - 0.055;
  return sign * encoded;
}

export function oklchToRgba(L: number, C: number, hDeg: number, alpha = 1): string {
  const h = (hDeg * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const r = Math.round(
    clamp01(srgbTransfer(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)) * 255,
  );
  const g = Math.round(
    clamp01(srgbTransfer(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)) * 255,
  );
  const bl = Math.round(
    clamp01(srgbTransfer(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)) * 255,
  );
  if (alpha >= 0.999) return `rgb(${r},${g},${bl})`;
  return `rgba(${r},${g},${bl},${alpha})`;
}
