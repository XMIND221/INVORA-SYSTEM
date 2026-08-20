import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Rect } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import type { InvoraKitPalette } from '@/lib/kits/meta';
import type { AmbianceTextureKind } from '@/lib/studio/ambiance-catalog';

type Props = {
  width: number;
  height: number;
  textureId: string;
  textureKind?: AmbianceTextureKind;
  palette: InvoraKitPalette;
  opacity: number;
};

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedOf(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function GrainLayer({ width, height, palette, opacity, seed }: Omit<Props, 'textureId' | 'textureKind'> & { seed: number }) {
  const dots = useMemo(() => {
    const rng = mulberry32(seed);
    const n = Math.min(400, Math.floor((width * height) / 120));
    return Array.from({ length: n }, () => ({
      cx: rng() * width,
      cy: rng() * height,
      r: rng() * 1.4 + 0.3,
      o: rng() * 0.35 + 0.08,
      c: rng() > 0.5 ? palette.accent : palette.ink,
    }));
  }, [width, height, palette.accent, palette.ink, seed]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {dots.map((d, i) => (
          <Circle key={`g-${i}`} cx={d.cx} cy={d.cy} r={d.r} fill={d.c} opacity={d.o} />
        ))}
      </Svg>
    </View>
  );
}

function GridLayer({ width, height, palette, opacity, step = 56 }: Omit<Props, 'textureId' | 'textureKind'> & { step?: number }) {
  const lines = useMemo(() => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let x = 0; x <= width; x += step) xs.push(x);
    for (let y = 0; y <= height; y += step) ys.push(y);
    return { xs, ys };
  }, [width, height, step]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {lines.xs.map((x) => (
          <Line key={`gx-${x}`} x1={x} y1={0} x2={x} y2={height} stroke={palette.primary} strokeWidth={1} opacity={0.28} />
        ))}
        {lines.ys.map((y) => (
          <Line key={`gy-${y}`} x1={0} y1={y} x2={width} y2={y} stroke={palette.primary} strokeWidth={1} opacity={0.28} />
        ))}
      </Svg>
    </View>
  );
}

function WeaveLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const cells = useMemo(() => {
    const step = Math.max(24, width / 12);
    const out: { x: number; y: number; horiz: boolean }[] = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        out.push({ x, y, horiz: ((x / step) + (y / step)) % 2 === 0 });
      }
    }
    return { step, cells: out };
  }, [width, height]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {cells.cells.map((c, i) =>
          c.horiz ? (
            <Rect
              key={`w-${i}`}
              x={c.x}
              y={c.y + cells.step * 0.28}
              width={cells.step}
              height={cells.step * 0.44}
              fill={palette.primary}
              opacity={0.42}
            />
          ) : (
            <Rect
              key={`w-${i}`}
              x={c.x + cells.step * 0.28}
              y={c.y}
              width={cells.step * 0.44}
              height={cells.step}
              fill={palette.accent}
              opacity={0.42}
            />
          ),
        )}
      </Svg>
    </View>
  );
}

function BokehLayer({ width, height, palette, opacity, seed }: Omit<Props, 'textureId' | 'textureKind'> & { seed: number }) {
  const blobs = useMemo(() => {
    const rng = mulberry32(seed);
    const n = Math.min(50, Math.floor(width / 8));
    return Array.from({ length: n }, () => ({
      cx: rng() * width,
      cy: rng() * height,
      r: rng() * 22 + 6,
      o: rng() * 0.22 + 0.06,
      c: rng() > 0.5 ? palette.accent : palette.primary,
    }));
  }, [width, height, palette, seed]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {blobs.map((b, i) => (
          <Circle key={`b-${i}`} cx={b.cx} cy={b.cy} r={b.r} fill={b.c} opacity={b.o} />
        ))}
      </Svg>
    </View>
  );
}

function RaysLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const cx = width / 2;
  const cy = height / 2;
  const n = 24;
  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * Math.PI * 2;
          return (
            <Line
              key={`r-${i}`}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(a) * width}
              y2={cy + Math.sin(a) * height}
              stroke={i % 2 ? palette.accent : palette.primary}
              strokeWidth={1.5}
              opacity={0.22}
            />
          );
        })}
      </Svg>
    </View>
  );
}

function RingsLayer({ width, height, palette, opacity, seed }: Omit<Props, 'textureId' | 'textureKind'> & { seed: number }) {
  const groups = useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({ length: 4 }, () => ({
      cx: rng() * width,
      cy: rng() * height,
      c: rng() > 0.5 ? palette.accent : palette.primary,
    }));
  }, [width, height, palette, seed]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {groups.map((g, gi) =>
          [12, 28, 44, 60].map((r) => (
            <Circle
              key={`ring-${gi}-${r}`}
              cx={g.cx}
              cy={g.cy}
              r={r}
              fill="none"
              stroke={g.c}
              strokeWidth={1.5}
              opacity={0.28 - r / 260}
            />
          )),
        )}
      </Svg>
    </View>
  );
}

function MarbleLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const veins = useMemo(
    () => [
      `M0 ${height * 0.3} Q${width * 0.35} ${height * 0.15} ${width * 0.6} ${height * 0.45} T${width} ${height * 0.35}`,
      `M0 ${height * 0.65} Q${width * 0.4} ${height * 0.5} ${width * 0.75} ${height * 0.72}`,
    ],
    [width, height],
  );
  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {veins.map((d, i) => (
          <Path key={`v-${i}`} d={d} stroke={palette.accent} strokeWidth={1.2} fill="none" opacity={0.35} />
        ))}
      </Svg>
    </View>
  );
}

function WavesLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const paths = useMemo(() => {
    const step = height / 6;
    return Array.from({ length: 6 }, (_, o) => {
      let d = `M -20 ${o * step}`;
      for (let x = 0; x <= width + 40; x += 80) d += ` q 40 -18 80 0 t 80 0`;
      return { d, c: o % 2 ? palette.accent : palette.primary };
    });
  }, [width, height, palette]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {paths.map((p, i) => (
          <Path key={`wv-${i}`} d={p.d} stroke={p.c} strokeWidth={2} fill="none" opacity={0.28} />
        ))}
      </Svg>
    </View>
  );
}

function StripesLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const stripes = useMemo(() => {
    const stripeStep = width / 8;
    return Array.from({ length: 12 }, (_, i) => ({
      x: -width + i * stripeStep,
      w: stripeStep * 0.6,
      c: i % 3 === 0 ? palette.primary : i % 3 === 1 ? palette.accent : palette.ink,
    }));
  }, [width, palette]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {stripes.map((s, i) => (
          <Polygon
            key={`st-${i}`}
            points={`${s.x},0 ${s.x + s.w},0 ${s.x + s.w - width},${height} ${s.x - width},${height}`}
            fill={s.c}
            opacity={0.32}
          />
        ))}
      </Svg>
    </View>
  );
}

function DotsLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const pts = useMemo(() => {
    const s = Math.max(28, width / 10);
    const out: { x: number; y: number }[] = [];
    for (let y = s / 2; y < height; y += s) {
      for (let x = s / 2; x < width; x += s) out.push({ x, y });
    }
    return out;
  }, [width, height]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {pts.map((p, i) => (
          <Circle key={`d-${i}`} cx={p.x} cy={p.y} r={3} fill={palette.accent} opacity={0.45} />
        ))}
      </Svg>
    </View>
  );
}

function HalftoneLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const pts = useMemo(() => {
    const s = Math.max(24, width / 12);
    const out: { x: number; y: number; r: number; c: string }[] = [];
    let row = 0;
    for (let y = s / 2; y < height; y += s) {
      row++;
      for (let x = s / 2; x < width; x += s) {
        out.push({
          x,
          y,
          r: 1.5 + (x / width) * 7,
          c: row % 2 ? palette.accent : palette.primary,
        });
      }
    }
    return out;
  }, [width, height, palette]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {pts.map((p, i) => (
          <Circle key={`h-${i}`} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={0.42} />
        ))}
      </Svg>
    </View>
  );
}

function SmokeLayer({ width, height, palette, opacity, seed }: Omit<Props, 'textureId' | 'textureKind'> & { seed: number }) {
  const blobs = useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({ length: 8 }, () => ({
      cx: rng() * width,
      cy: rng() * height,
      rx: rng() * 80 + 30,
      ry: rng() * 60 + 24,
      c: rng() > 0.5 ? palette.accent : palette.primary,
      o: rng() * 0.18 + 0.06,
    }));
  }, [width, height, palette, seed]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <Svg width={width} height={height}>
        {blobs.map((b, i) => (
          <Ellipse key={`sm-${i}`} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill={b.c} opacity={b.o} />
        ))}
      </Svg>
    </View>
  );
}

function GoldSheenLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  const lines = useMemo(() => Array.from({ length: 16 }, (_, i) => i), []);
  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <LinearGradient
        colors={[`${palette.accent}00`, `${palette.primary}33`, `${palette.accent}22`]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Svg width={width} height={height}>
        {lines.map((i) => (
          <Line
            key={`ln-${i}`}
            x1={-width * 0.2 + i * (width / 10)}
            y1={0}
            x2={width * 0.3 + i * (width / 10)}
            y2={height}
            stroke={palette.primary}
            strokeWidth={0.8}
            opacity={0.14}
          />
        ))}
      </Svg>
    </View>
  );
}

function SilkLayer({ width, height, palette, opacity }: Omit<Props, 'textureId' | 'textureKind'>) {
  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
      <LinearGradient
        colors={[`${palette.surface}00`, `${palette.accent}66`, `${palette.surface}00`]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={StyleSheet.absoluteFill}
      />
      <Svg width={width} height={height}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Line
            key={`sk-${i}`}
            x1={0}
            y1={(height / 8) * i}
            x2={width}
            y2={(height / 8) * i + width * 0.06}
            stroke={palette.primary}
            strokeWidth={0.5}
            opacity={0.06}
          />
        ))}
      </Svg>
    </View>
  );
}

function inferKind(textureId: string, textureKind?: AmbianceTextureKind): AmbianceTextureKind {
  if (textureKind && textureKind !== 'none') return textureKind;
  const legacy: Record<string, AmbianceTextureKind> = {
    gold_foil: 'grain',
    gold_linen: 'grain',
    ivory_linen: 'weave',
    velvet_night: 'grain',
    velvet_grain: 'grain',
    silk_blush: 'waves',
    petal_soft: 'bokeh',
    kente_weave: 'weave',
    marble_vein: 'vein',
    marble_carrara: 'vein',
    champagne_grain: 'grain',
    editorial_paper: 'grain',
  };
  return legacy[textureId] ?? 'grain';
}

export function PremiumTextureOverlay({ width, height, textureId, textureKind, palette, opacity }: Props) {
  if (textureId === 'none' || opacity <= 0.02) return null;

  const kind = inferKind(textureId, textureKind);
  const seed = seedOf(textureId);
  const common = { width, height, palette, opacity };

  switch (kind) {
    case 'none':
      return null;
    case 'grid':
      return <GridLayer {...common} step={56} />;
    case 'mesh':
      return <GridLayer {...common} step={48} />;
    case 'weave':
      return <WeaveLayer {...common} />;
    case 'dots':
      return <DotsLayer {...common} />;
    case 'halftone':
      return <HalftoneLayer {...common} />;
    case 'lines':
      return (
        <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
          <Svg width={width} height={height}>
            {Array.from({ length: 14 }).map((_, i) => (
              <Line
                key={`ln-${i}`}
                x1={-width + i * (width / 7)}
                y1={0}
                x2={width + i * (width / 7)}
                y2={height}
                stroke={palette.primary}
                strokeWidth={2}
                opacity={0.3}
              />
            ))}
          </Svg>
        </View>
      );
    case 'stripes':
      return <StripesLayer {...common} />;
    case 'vein':
      return <MarbleLayer {...common} />;
    case 'waves':
      return <WavesLayer {...common} />;
    case 'rings':
      return <RingsLayer {...common} seed={seed} />;
    case 'rays':
      return <RaysLayer {...common} />;
    case 'bokeh':
      return <BokehLayer {...common} seed={seed} />;
    case 'smoke':
      return <SmokeLayer {...common} seed={seed} />;
    case 'splash':
      return <BokehLayer {...common} seed={seed + 3} />;
    case 'perforation':
      return (
        <View style={[StyleSheet.absoluteFill, { opacity }]} pointerEvents="none">
          <Svg width={width} height={height}>
            {Array.from({ length: Math.floor(width / 20) }).map((_, i) => (
              <Circle
                key={`p-${i}`}
                cx={10 + i * 20}
                cy={height / 2}
                r={4}
                fill={palette.surface}
                stroke={palette.primary}
                strokeWidth={1.5}
                opacity={0.5}
              />
            ))}
          </Svg>
        </View>
      );
    case 'grain':
      if (textureId.includes('linen') || textureId.includes('foil') || textureId.includes('champagne')) {
        return <GoldSheenLayer {...common} />;
      }
      if (textureId.includes('blush') || textureId.includes('silk')) {
        return <SilkLayer {...common} />;
      }
      return <GrainLayer {...common} seed={seed} />;
    default:
      return <GrainLayer {...common} seed={seed} />;
  }
}
