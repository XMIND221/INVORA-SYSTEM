import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import type { InvoraPassTheme } from '@/lib/venue-visitor-pass/invora-pass-theme';

const N = (a: number) => `rgba(233,233,237,${a})`;

type Props = {
  t: InvoraPassTheme;
  width: number;
  height: number;
  s: (n: number) => number;
};

function VBars({
  width,
  height,
  pitch,
  thickness,
  color,
}: {
  width: number;
  height: number;
  pitch: number;
  thickness: number;
  color: string;
}) {
  const n = Math.ceil(width / pitch) + 1;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{ position: 'absolute', left: i * pitch, top: 0, width: thickness, height, backgroundColor: color }}
        />
      ))}
    </>
  );
}

function HBars({
  width,
  height,
  pitch,
  thickness,
  color,
}: {
  width: number;
  height: number;
  pitch: number;
  thickness: number;
  color: string;
}) {
  const n = Math.ceil(height / pitch) + 1;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{ position: 'absolute', top: i * pitch, left: 0, width, height: thickness, backgroundColor: color }}
        />
      ))}
    </>
  );
}

function DiagBars({
  width,
  height,
  pitch,
  thickness,
  color,
  deg,
}: {
  width: number;
  height: number;
  pitch: number;
  thickness: number;
  color: string;
  deg: number;
}) {
  const span = Math.max(width, height) * 3;
  const n = Math.ceil(span / pitch);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: -height,
            top: i * pitch - height,
            width: span,
            height: thickness,
            backgroundColor: color,
            transform: [{ rotate: `${deg}deg` }],
          }}
        />
      ))}
    </>
  );
}

function Rings({
  cx,
  cy,
  pitch,
  count,
  color,
}: {
  cx: number;
  cy: number;
  pitch: number;
  count: number;
  color: string;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const r = (i + 1) * pitch;
        return (
          <View
            key={i}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: cx - r,
              top: cy - r,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              borderWidth: 1,
              borderColor: color,
            }}
          />
        );
      })}
    </>
  );
}

function Dots({
  width,
  height,
  pitch,
  size,
  color,
}: {
  width: number;
  height: number;
  pitch: number;
  size: number;
  color: string;
}) {
  const cols = Math.ceil(width / pitch) + 1;
  const rows = Math.ceil(height / pitch) + 1;
  const cells: { x: number; y: number; key: string }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ x: c * pitch, y: r * pitch, key: `${r}-${c}` });
    }
  }
  return (
    <>
      {cells.map((cell) => (
        <View
          key={cell.key}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: cell.x,
            top: cell.y,
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
          }}
        />
      ))}
    </>
  );
}

/**
 * 16 motifs du pack v3.2 — CSS porté en Views RN, même teinte oklch.
 * Aucune photo : le motif identifie la catégorie.
 */
export function PassMotif({ t, width, height, s }: Props) {
  const i = t.motifIndex;
  const A = t.ink;

  if (i === 0) {
    const pitch = s(19);
    return (
      <>
        {Array.from({ length: Math.ceil(width / pitch) + 1 }, (_, n) => (
          <View key={n} pointerEvents="none">
            <View
              style={{
                position: 'absolute',
                left: n * pitch,
                top: 0,
                width: s(2),
                height,
                backgroundColor: N(0.11),
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: n * pitch + s(9),
                top: 0,
                width: s(1),
                height,
                backgroundColor: N(0.05),
              }}
            />
          </View>
        ))}
      </>
    );
  }
  if (i === 1) {
    return <Rings cx={width * 0.5} cy={height * 1.28} pitch={s(16)} count={12} color={A(0.15)} />;
  }
  if (i === 2) {
    return (
      <>
        <VBars width={width} height={height} pitch={s(46)} thickness={1} color={N(0.08)} />
        <HBars width={width} height={height} pitch={s(46)} thickness={1} color={N(0.08)} />
      </>
    );
  }
  if (i === 3) {
    return <Rings cx={width * 0.76} cy={height * 0.14} pitch={s(17)} count={10} color={A(0.15)} />;
  }
  if (i === 4) {
    const blobs = [
      { x: 0.22, y: 0.24, r: 46, a: 0.14 },
      { x: 0.72, y: 0.16, r: 34, a: 0.11 },
      { x: 0.58, y: 0.68, r: 54, a: 0.09 },
      { x: 0.14, y: 0.74, r: 26, a: 0.12 },
    ];
    return (
      <>
        {blobs.map((b, k) => (
          <View
            key={k}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: width * b.x - s(b.r),
              top: height * b.y - s(b.r),
              width: s(b.r) * 2,
              height: s(b.r) * 2,
              borderRadius: s(b.r),
              backgroundColor: A(b.a),
            }}
          />
        ))}
      </>
    );
  }
  if (i === 5) {
    const cx = width * 0.5;
    const cy = height * 1.22;
    const len = Math.max(width, height) * 1.6;
    return (
      <>
        {Array.from({ length: 24 }, (_, n) => (
          <View
            key={n}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              width: s(2),
              height: len,
              backgroundColor: A(0.13),
              transformOrigin: 'top center',
              transform: [{ rotate: `${n * 15}deg` }],
            }}
          />
        ))}
      </>
    );
  }
  if (i === 6) {
    return (
      <>
        <Dots width={width} height={height} pitch={s(12)} size={s(5)} color={A(0.4)} />
        <LinearGradient
          colors={['transparent', 'rgba(22,24,38,0.9)']}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </>
    );
  }
  if (i === 7) {
    return (
      <>
        <HBars width={width} height={height} pitch={s(13)} thickness={1} color={A(0.13)} />
        <HBars width={width} height={height} pitch={s(39)} thickness={1} color={N(0.05)} />
      </>
    );
  }
  if (i === 8) {
    return (
      <>
        <HBars width={width} height={height} pitch={s(23)} thickness={1} color={N(0.07)} />
        <VBars width={width} height={height} pitch={s(23)} thickness={1} color={N(0.07)} />
      </>
    );
  }
  if (i === 9) {
    return (
      <>
        <DiagBars width={width} height={height} pitch={s(15)} thickness={s(2)} color={A(0.12)} deg={135} />
        <DiagBars width={width} height={height} pitch={s(15)} thickness={s(2)} color={N(0.05)} deg={45} />
      </>
    );
  }
  if (i === 10) {
    const pitch = s(27);
    const n = Math.ceil(width / pitch) + 1;
    return (
      <>
        {Array.from({ length: n }, (_, k) => (
          <View key={k}>
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: k * pitch + s(7),
                top: 0,
                width: s(3),
                height,
                backgroundColor: N(0.1),
              }}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: k * pitch + s(13),
                top: 0,
                width: s(2),
                height,
                backgroundColor: A(0.07),
              }}
            />
          </View>
        ))}
      </>
    );
  }
  if (i === 11) {
    return <DiagBars width={width} height={height} pitch={s(27)} thickness={s(2)} color={A(0.12)} deg={74} />;
  }
  if (i === 12) {
    return (
      <>
        <DiagBars width={width} height={height} pitch={s(11)} thickness={s(3)} color={N(0.09)} deg={45} />
        <DiagBars width={width} height={height} pitch={s(11)} thickness={s(3)} color={N(0.06)} deg={-45} />
      </>
    );
  }
  if (i === 13) {
    return (
      <>
        <Dots width={width} height={height} pitch={s(26)} size={s(5)} color={A(0.34)} />
        <DiagBars width={width} height={height} pitch={s(26)} thickness={1} color={N(0.05)} deg={30} />
      </>
    );
  }
  if (i === 14) {
    return (
      <>
        {Array.from({ length: Math.ceil(width / s(40)) + 1 }, (_, k) => (
          <View
            key={k}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: k * s(40),
              top: 0,
              width: s(20),
              height,
              backgroundColor: A(0.13),
            }}
          />
        ))}
        <HBars width={width} height={height} pitch={s(30)} thickness={1} color="rgba(22,24,38,0.24)" />
      </>
    );
  }
  return (
    <LinearGradient
      colors={[N(0.06), 'transparent']}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
  );
}
