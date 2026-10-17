// INVORA — Opening officielle (pack splash 6.4 s).
// Géométrie et temps : invora-splash-core.js. Chaque image est dessinée dans le SVG.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import core from './invora-splash-core';

export const BRAND_OPENING_VERSION = 'splash-open-6s4-soft';

const session = globalThis as { __invoraBrandOpening?: string };
export async function hasPlayedBrandOpening(): Promise<boolean> {
  return session.__invoraBrandOpening === BRAND_OPENING_VERSION;
}
export async function markBrandOpeningPlayed(): Promise<void> {
  session.__invoraBrandOpening = BRAND_OPENING_VERSION;
}

const SAFETY_MS = 12000;
const FADE_MS = 350;
const INK = core.COLORS.ink;
const BG = core.COLORS.bg;

type Props = { onFinished: () => void; onReady?: () => void };

export default function InvoraBrandOpening({ onFinished, onReady }: Props) {
  const { width, height } = useWindowDimensions();
  const fade = useRef(new Animated.Value(1)).current;
  const done = useRef(false);
  const [fading, setFading] = useState(false);
  const [time, setTime] = useState(0);

  const finish = (withFade: boolean) => {
    if (done.current) return;
    done.current = true;
    if (!withFade) {
      onFinished();
      return;
    }
    setTime(core.DURATION);
    setFading(true);
  };

  useEffect(() => {
    if (!fading) return;
    Animated.timing(fade, { toValue: 0, duration: FADE_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true })
      .start(() => onFinished());
  }, [fading, fade, onFinished]);

  useEffect(() => {
    let raf = 0;
    let start = 0;
    let last = 0;
    const playMs = core.DURATION * 1000;
    const loop = (now: number) => {
      if (done.current) return;
      if (!start) start = now;
      const elapsed = now - start;
      if (now - last >= 32) {
        last = now;
        setTime(Math.min(core.DURATION, elapsed / 1000));
      }
      if (elapsed >= playMs) {
        finish(true);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame((now) => {
      onReady?.();
      start = now;
      raf = requestAnimationFrame(loop);
    });
    const safety = setTimeout(() => finish(false), SAFETY_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
    };
  }, []);

  const f = core.frame(time);
  const L = core.LAYOUT;
  const b = f.bar;
  const len = Math.max(b.len, 0.01);
  const thick = Math.max(b.thick, 0.01);
  const pad = 28;
  const axis = Math.max(8 * f.sym.s, 1);
  const beamW = Math.max(f.beam.w, 1);
  const ringR = Math.max(f.frameRing.r, 0.01);
  const ringCirc = 2 * Math.PI * ringR;

  return (
    <Animated.View style={[styles.root, fading ? { opacity: fade } : null]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => finish(true)}>
        <Svg width={width} height={height} viewBox={`0 0 ${core.W} ${core.H}`} preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id="ivAtmo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#C9A0E8" />
              <Stop offset="1" stopColor="#C9A0E8" stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="ivBloom" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#E9E0F5" stopOpacity={0.55} />
              <Stop offset="0.42" stopColor="#C9A0E8" stopOpacity={0.16} />
              <Stop offset="1" stopColor="#C9A0E8" stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="ivCore" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#F7F4FC" stopOpacity={0.95} />
              <Stop offset="0.28" stopColor="#F3EEFA" stopOpacity={0.45} />
              <Stop offset="1" stopColor="#C9A0E8" stopOpacity={0} />
            </RadialGradient>
            <ClipPath id="ivWmClip">
              <Rect x={-5} y={0} width={280} height={40} />
            </ClipPath>
            <ClipPath id="ivWmReveal">
              <Rect x={f.wordmark.clipX} y={-5} width={Math.max(f.wordmark.clipW, 0.01)} height={52} />
            </ClipPath>
          </Defs>
          <Rect width={core.W} height={core.H} fill={BG} />
          <G transform={`translate(540 960) scale(${f.cam}) translate(-540 -960)`}>
            <Ellipse cx={540} cy={f.sym.y} rx={640} ry={640} fill="url(#ivAtmo)" opacity={f.glow} />
            {f.scan.trail > 0.01 ? (
              <Ellipse cx={540} cy={f.scan.y} rx={460} ry={130} fill="url(#ivBloom)" opacity={Math.min(1, f.scan.trail * 3.2)} />
            ) : null}
            {f.beam.o > 0.02 ? (
              <G>
                <Ellipse cx={f.sym.x} cy={f.sym.y} rx={beamW * 1.6} ry={620} fill="url(#ivBloom)" opacity={f.beam.o} />
                <Ellipse cx={f.sym.x} cy={f.sym.y} rx={axis * 2.2} ry={74.16 * f.sym.s * 0.72} fill="url(#ivCore)" opacity={f.beam.o} />
              </G>
            ) : null}
            <G transform="translate(540 960) rotate(-90)">
              <Circle
                r={ringR}
                fill="none"
                stroke="#D9C4EE"
                strokeWidth={1.5}
                strokeDasharray={`${ringCirc} ${ringCirc}`}
                strokeDashoffset={f.frameRing.dash * ringCirc}
                opacity={f.frameRing.o}
              />
            </G>
            {f.ripples.map((q, i) => (
              <Circle key={`rip${i}`} cx={540} cy={f.sym.y} r={q.r} fill="none" stroke="#D9C4EE" strokeWidth={q.w} opacity={q.o} />
            ))}
            <G transform={`translate(540 ${f.sym.y}) rotate(${f.orbit.rot})`} opacity={f.orbit.o}>
              <Circle r={(214 * f.sym.s) / 4.5} fill="none" stroke="#D9C4EE" strokeWidth={1.2} strokeDasharray="2 14" />
              <G transform={`rotate(${-f.orbit.rot * 2.4})`}>
                <Circle r={(250 * f.sym.s) / 4.5} fill="none" stroke="#D9C4EE" strokeWidth={1} strokeDasharray="1 22" />
              </G>
            </G>
            <Circle cx={540} cy={f.sym.y} r={f.pulse.r} fill="none" stroke="#C9A0E8" strokeWidth={f.pulse.w} opacity={f.pulse.o} />
            {f.dots.map((d, i) =>
              d.o <= 0.02 ? null : (
                <Circle key={`d${i}`} cx={d.x} cy={d.y} r={d.r} fill={d.h > 0.35 ? '#EADFF7' : INK} opacity={d.o} />
              ),
            )}
            {f.finders.map((q, i) => (
              <Path
                key={`f${i}`}
                d={core.FINDER_PATH}
                fillRule="evenodd"
                fill={INK}
                opacity={q.o}
                transform={`translate(${q.x} ${q.y}) scale(${Math.max(q.s, 0.001)}) translate(-70 -70)`}
              />
            ))}
            <G transform={`translate(${f.sym.x} ${f.sym.y}) scale(${f.sym.s}) translate(-50 -50)`}>
              <Path d={f.ring.d} fill={INK} opacity={f.ring.o} />
            </G>
            <G
              transform={`translate(${b.x - len / 2 - pad} ${b.y - thick / 2 - pad}) rotate(${b.rot} ${len / 2 + pad} ${thick / 2 + pad})`}
            >
              <Ellipse
                cx={len / 2 + pad}
                cy={thick / 2 + pad}
                rx={len / 2 + 90}
                ry={Math.max(58, thick * 2.2)}
                fill="url(#ivBloom)"
                opacity={b.glow}
              />
              <Ellipse
                cx={len / 2 + pad}
                cy={thick / 2 + pad}
                rx={len / 2}
                ry={Math.max(14, thick * 0.85)}
                fill="url(#ivCore)"
                opacity={b.glow}
              />
              <Rect x={pad} y={pad} width={len} height={thick} rx={thick / 2} fill={INK} opacity={1 - b.glow} />
            </G>
            <G opacity={f.wordmark.o} transform={`translate(${L.wordmark.x} ${L.wordmark.y + 1.6 + f.wordmark.dy}) scale(1.6)`}>
              <G clipPath="url(#ivWmReveal)">
                <G clipPath="url(#ivWmClip)">
                  <Path d={core.WORDMARK.strokes} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="miter" />
                </G>
                <Path d={core.WORDMARK.o} fill={INK} />
              </G>
            </G>
            <SvgText
              textAnchor="middle"
              fontFamily="System"
              fontWeight="500"
              fontSize={L.slogan.size}
              fill="#A9AEB8"
              x={L.slogan.x}
              y={L.slogan.y}
              opacity={f.slogan.o}
            >
              {core.SLOGAN}
            </SvgText>
          </G>
        </Svg>
      </Pressable>
    </Animated.View>
  );
}

export { InvoraBrandOpening };

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFillObject, backgroundColor: BG, zIndex: 9999, elevation: 9999 },
});
