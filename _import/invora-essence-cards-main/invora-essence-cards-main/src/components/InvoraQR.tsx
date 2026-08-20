import { useMemo } from "react";

/**
 * INVORA Premium QR — a stylized faux-QR rendered as SVG.
 * Deterministic per `seed`. Not a scannable QR; a design signature.
 * Glassmorphism wrapper handled by parent.
 */
interface InvoraQRProps {
  seed: string;
  accent: string; // oklch color
  size?: number;
}

function hash(s: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function InvoraQR({ seed, accent, size = 88 }: InvoraQRProps) {
  const modules = 21;
  const cell = 4;
  const dim = modules * cell;

  const grid = useMemo(() => {
    let h = hash(seed);
    const g: boolean[][] = [];
    for (let y = 0; y < modules; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < modules; x++) {
        h = (h * 1664525 + 1013904223) >>> 0;
        row.push((h & 7) < 3);
      }
      g.push(row);
    }
    // Finder patterns (TL, TR, BL)
    const finders = [
      [0, 0],
      [modules - 7, 0],
      [0, modules - 7],
    ];
    for (const [fx, fy] of finders) {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const onRing = x === 0 || y === 0 || x === 6 || y === 6;
          const onInner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          g[fy + y][fx + x] = onRing || onInner;
        }
      }
    }
    // Clear monogram zone (center 5x5)
    const c0 = Math.floor(modules / 2) - 2;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) g[c0 + y][c0 + x] = false;
    return g;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${dim} ${dim}`}
      width={size}
      height={size}
      role="img"
      aria-label="INVORA signature code"
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id={`glow-${seed}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width={dim} height={dim} fill={`url(#glow-${seed})`} />
      {grid.map((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect
              key={`${x}-${y}`}
              x={x * cell + 0.25}
              y={y * cell + 0.25}
              width={cell - 0.5}
              height={cell - 0.5}
              rx={0.6}
              fill="oklch(0.98 0.005 90)"
              opacity={0.95}
            />
          ) : null,
        ),
      )}
      {/* Central INVORA monogram */}
      <g transform={`translate(${dim / 2}, ${dim / 2})`}>
        <circle r={9} fill="oklch(0.1 0 0 / 0.55)" stroke={accent} strokeWidth={0.6} />
        <text
          x="0"
          y="0.5"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-display), serif"
          fontSize="7"
          fontWeight={500}
          fill="oklch(0.98 0.005 90)"
          letterSpacing="0.5"
        >
          IV
        </text>
      </g>
    </svg>
  );
}
