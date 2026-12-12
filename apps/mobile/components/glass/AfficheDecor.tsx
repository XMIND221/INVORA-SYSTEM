import { memo } from 'react';
import Svg, { Circle, Defs, G, Line, Path, Polygon, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { fonts } from '@/constants/theme';

/**
 * Décor graphique des affiches INVORA — un univers par famille :
 * soleil d’arche, étoiles géométriques, faisceaux de scène, confettis,
 * éventail art déco, ondes, motifs wax, rosace guillochée.
 */

export type DecorLayout = 'arche' | 'medaillon' | 'editorial' | 'decale' | 'ecrin' | 'cercle' | 'immersif' | 'officiel';

type Props = {
  layout: DecorLayout;
  width: number;
  height: number;
  accent: string;
  ink: string;
  light: boolean;
  /** Mot géant gravé en fond (type d’événement). */
  word?: string;
  /** Identifiant unique des dégradés SVG. */
  uid?: string;
};

/** Pseudo-aléatoire stable : même affiche, même décor. */
function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function wedges(cx: number, cy: number, r: number, n: number, from = 0, to = 360) {
  const out: string[] = [];
  const step = (to - from) / n;
  for (let i = 0; i < n; i += 2) {
    const a1 = ((from + i * step - 90) * Math.PI) / 180;
    const a2 = ((from + (i + 1) * step - 90) * Math.PI) / 180;
    out.push(
      `M${cx} ${cy}L${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}L${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}Z`,
    );
  }
  return out;
}

function star8(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const rr = i % 2 === 0 ? r : r * 0.55;
    const a = (i * Math.PI) / 8;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return pts.join(' ');
}

function sparkle(cx: number, cy: number, r: number) {
  const t = r * 0.18;
  return `M${cx} ${cy - r}Q${cx + t} ${cy - t} ${cx + r} ${cy}Q${cx + t} ${cy + t} ${cx} ${cy + r}Q${cx - t} ${cy + t} ${cx - r} ${cy}Q${cx - t} ${cy - t} ${cx} ${cy - r}Z`;
}

function Glow({ id, cx, cy, r, color, o }: { id: string; cx: number; cy: number; r: number; color: string; o: number }) {
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx={cx} cy={cy} rx={r} ry={r} fx={cx} fy={cy} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={color} stopOpacity={o} />
          <Stop offset="0.45" stopColor={color} stopOpacity={o * 0.35} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
    </>
  );
}

export const AfficheDecor = memo(function AfficheDecor({ layout, width: W, height: H, accent, ink, light, word, uid = 'a' }: Props) {
  const R = Math.max(W, H) * 1.2;
  const glowColor = light ? '#FFFFFF' : accent;

  let body: React.ReactNode = null;

  if (layout === 'arche') {
    const cx = W / 2;
    const cy = H * 0.24;
    const r = rand(7);
    body = (
      <>
        <Glow id={`g-arche-${uid}`} cx={cx} cy={cy} r={W * 0.7} color={glowColor} o={light ? 0.9 : 0.5} />
        <G opacity={light ? 0.11 : 0.1}>
          {wedges(cx, cy, R, 72).map((d, i) => (
            <Path key={i} d={d} fill={accent} />
          ))}
        </G>
        {Array.from({ length: 26 }).map((_, i) => {
          const x = r() * W;
          const y = r() * H * 0.9;
          const s = 6 + r() * 16;
          return (
            <G key={i} opacity={0.25 + r() * 0.45} transform={`rotate(${r() * 180} ${x} ${y})`}>
              <Path d={`M${x} ${y - s}C${x + s} ${y - s / 2} ${x + s / 2} ${y + s / 2} ${x} ${y + s}C${x - s / 2} ${y + s / 2} ${x - s} ${y - s / 2} ${x} ${y - s}Z`} fill={accent} />
            </G>
          );
        })}
      </>
    );
  } else if (layout === 'medaillon') {
    const cx = W / 2;
    const cy = H * 0.37;
    const tile = 150;
    const stars: React.ReactNode[] = [];
    for (let y = tile / 2; y < H + tile; y += tile) {
      for (let x = (Math.round(y / tile) % 2) * (tile / 2); x < W + tile; x += tile) {
        stars.push(<Polygon key={`${x}-${y}`} points={star8(x, y, tile * 0.34)} fill="none" stroke={accent} strokeWidth={1.4} />);
      }
    }
    const r = rand(3);
    body = (
      <>
        <G opacity={0.13}>{stars}</G>
        <Glow id={`g-med-${uid}`} cx={cx} cy={cy} r={W * 0.62} color={accent} o={0.55} />
        {[1.0, 1.18, 1.38].map((f, i) => (
          <Circle key={i} cx={cx} cy={cy} r={W * 0.36 * f} fill="none" stroke={accent} strokeWidth={1.2} strokeDasharray={i === 1 ? '4 12' : undefined} opacity={0.35 - i * 0.08} />
        ))}
        {Array.from({ length: 30 }).map((_, i) => (
          <Circle key={i} cx={r() * W} cy={r() * H * 0.6} r={1.5 + r() * 3.5} fill={accent} opacity={0.3 + r() * 0.6} />
        ))}
      </>
    );
  } else if (layout === 'editorial') {
    const vx = W / 2;
    const vy = H * 0.5;
    const lines: React.ReactNode[] = [];
    for (let i = -12; i <= 12; i++) lines.push(<Line key={`v${i}`} x1={vx} y1={vy} x2={vx + i * 160} y2={H} stroke={accent} strokeWidth={1.2} />);
    for (let j = 1; j < 9; j++) {
      const y = vy + (H - vy) * Math.pow(j / 9, 1.8);
      lines.push(<Line key={`h${j}`} x1={0} y1={y} x2={W} y2={y} stroke={accent} strokeWidth={1.2} />);
    }
    body = (
      <>
        <G opacity={0.16}>{lines}</G>
        <G opacity={0.14}>
          <Polygon points={`${W * 0.15},0 ${W * 0.32},0 ${W * 0.62},${H * 0.62} ${W * 0.38},${H * 0.62}`} fill="#FFFFFF" />
          <Polygon points={`${W * 0.7},0 ${W * 0.8},0 ${W * 0.7},${H * 0.6} ${W * 0.52},${H * 0.6}`} fill={accent} />
        </G>
        <Glow id={`g-edi-${uid}`} cx={W * 0.78} cy={H * 0.08} r={W * 0.6} color={accent} o={0.45} />
      </>
    );
  } else if (layout === 'decale') {
    const r = rand(11);
    const palette = [accent, '#F5C84C', '#5B8DEF', '#E86A5A', '#5FB58C'];
    body = (
      <>
        <Glow id={`g-dec-${uid}`} cx={W * 0.85} cy={H * 0.12} r={W * 0.55} color="#FFFFFF" o={0.7} />
        {Array.from({ length: 46 }).map((_, i) => {
          const x = r() * W;
          const edge = r() < 0.5;
          const y = edge ? r() * H * 0.12 + 30 : H * 0.48 + r() * H * 0.12;
          const c = palette[i % palette.length]!;
          const s = 10 + r() * 18;
          const kind = i % 4;
          const rot = r() * 360;
          return (
            <G key={i} opacity={0.55 + r() * 0.4} transform={`rotate(${rot} ${x} ${y})`}>
              {kind === 0 ? <Circle cx={x} cy={y} r={s / 2} fill={c} /> : null}
              {kind === 1 ? <Rect x={x} y={y} width={s * 1.6} height={s * 0.5} rx={3} fill={c} /> : null}
              {kind === 2 ? <Polygon points={`${x},${y - s / 2} ${x + s / 2},${y + s / 2} ${x - s / 2},${y + s / 2}`} fill={c} /> : null}
              {kind === 3 ? <Path d={`M${x - s} ${y}q${s / 2} ${-s / 2} ${s} 0t${s} 0`} stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
            </G>
          );
        })}
      </>
    );
  } else if (layout === 'ecrin') {
    const cx = W / 2;
    const cy = H * 0.33;
    const r = rand(5);
    body = (
      <>
        <Glow id={`g-ecr-${uid}`} cx={cx} cy={cy} r={W * 0.75} color={accent} o={0.45} />
        <G opacity={0.2}>
          {wedges(cx, cy, R, 60, -80, 80).map((d, i) => (
            <Path key={i} d={d} fill={accent} />
          ))}
        </G>
        {[0.42, 0.52, 0.62, 0.74].map((f, i) => (
          <Path
            key={i}
            d={`M${cx - W * f} ${cy}A${W * f} ${W * f} 0 0 1 ${cx + W * f} ${cy}`}
            fill="none"
            stroke={accent}
            strokeWidth={1.4}
            opacity={0.45 - i * 0.08}
          />
        ))}
        {Array.from({ length: 14 }).map((_, i) => {
          const x = r() * W;
          const y = r() * H * 0.75;
          return <Path key={i} d={sparkle(x, y, 8 + r() * 22)} fill={accent} opacity={0.4 + r() * 0.6} />;
        })}
      </>
    );
  } else if (layout === 'cercle') {
    const cx = W * 0.6;
    const cy = H * 0.3;
    const r = rand(9);
    body = (
      <>
        <Glow id={`g-cer-${uid}`} cx={cx} cy={cy} r={W * 0.8} color="#FFFFFF" o={light ? 0.8 : 0.3} />
        {Array.from({ length: 9 }).map((_, i) => (
          <Circle key={i} cx={cx} cy={cy} r={W * 0.42 + i * 58} fill="none" stroke={accent} strokeWidth={i % 3 === 0 ? 2 : 1} opacity={0.32 - i * 0.03} />
        ))}
        {Array.from({ length: 40 }).map((_, i) => {
          const a = r() * Math.PI * 2;
          const d = W * 0.45 + r() * W * 0.5;
          return <Circle key={`d${i}`} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={3 + r() * 6} fill={accent} opacity={0.18 + r() * 0.35} />;
        })}
      </>
    );
  } else if (layout === 'immersif') {
    const band = (y: number, key: string) => {
      const tri: React.ReactNode[] = [];
      const s = 44;
      for (let x = 0; x < W + s; x += s) {
        tri.push(<Polygon key={`${key}a${x}`} points={`${x},${y} ${x + s / 2},${y - s * 0.8} ${x + s},${y}`} fill={accent} opacity={0.75} />);
        tri.push(<Polygon key={`${key}b${x}`} points={`${x},${y + 14} ${x + s / 2},${y + 14 + s * 0.5} ${x + s},${y + 14}`} fill="none" stroke={accent} strokeWidth={2} opacity={0.6} />);
        tri.push(<Rect key={`${key}c${x}`} x={x + s / 2 - 5} y={y + s * 0.8 + 6} width={10} height={10} fill={accent} opacity={0.6} transform={`rotate(${45} ${x + s / 2} ${y + s * 0.8 + 11})`} />);
      }
      return <G key={key}>{tri}</G>;
    };
    body = (
      <>
        <Glow id={`g-imm-${uid}`} cx={W * 0.2} cy={H * 0.78} r={W * 0.9} color={accent} o={0.4} />
        {band(H * 0.105, 'top')}
        <G opacity={0.5}>
          {Array.from({ length: 12 }).map((_, i) => (
            <Path key={i} d={`M${W - 70} ${H * 0.16 + i * 52}l18 18-18 18-18-18Z`} fill="none" stroke={accent} strokeWidth={2} />
          ))}
        </G>
      </>
    );
  } else if (layout === 'officiel') {
    const cx = W / 2;
    const cy = H * 0.145;
    const petals: React.ReactNode[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI * 2) / 36;
      petals.push(
        <Circle key={i} cx={cx + Math.cos(a) * 70} cy={cy + Math.sin(a) * 70} r={150} fill="none" stroke={accent} strokeWidth={1} />,
      );
    }
    body = (
      <>
        <Glow id={`g-off-${uid}`} cx={cx} cy={cy} r={W * 0.7} color={accent} o={0.4} />
        <G opacity={0.16}>{petals}</G>
        <G opacity={0.1}>
          {wedges(cx, cy, R, 96).map((d, i) => (
            <Path key={i} d={d} fill={ink} />
          ))}
        </G>
      </>
    );
  }

  // Bokeh : orbes de lumière douces.
  const rb = rand(word ? word.length * 17 + 3 : 21);
  const bokeh = Array.from({ length: 11 }).map((_, i) => {
    const big = i < 3;
    return (
      <Circle
        key={`b${i}`}
        cx={rb() * W}
        cy={rb() * H * 0.85}
        r={big ? 70 + rb() * 70 : 18 + rb() * 34}
        fill={`url(#bokeh-${uid})`}
        opacity={big ? 0.35 : 0.55 + rb() * 0.4}
      />
    );
  });

  const wordSize = word ? Math.min(380, (W * 1.25) / Math.max(4, word.length)) : 0;
  const wordY = layout === 'officiel' ? H * 0.5 : layout === 'cercle' ? H * 0.22 : H * 0.36;

  return (
    <Svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
      <Defs>
        <RadialGradient id={`bokeh-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={glowColor} stopOpacity={0.9} />
          <Stop offset="0.55" stopColor={glowColor} stopOpacity={0.25} />
          <Stop offset="1" stopColor={glowColor} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {body}
      {word ? (
        <SvgText
          x={W / 2}
          y={wordY}
          textAnchor="middle"
          fontFamily={fonts.display}
          fontSize={wordSize}
          letterSpacing={wordSize * 0.04}
          fill="none"
          stroke={accent}
          strokeWidth={3}
          opacity={light ? 0.55 : 0.45}
        >
          {word}
        </SvgText>
      ) : null}
      {bokeh}
    </Svg>
  );
});
