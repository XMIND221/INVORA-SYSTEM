import { forwardRef, memo, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Animated, Platform } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useReducedMotion } from '@/components/access-catalog/useReducedMotion';
import type { Plan, PlanSeat, PlanTable, Viewport, ZoneId } from '@/modules/seating-plan';
import type { AccessPaint } from './accessReserved';
import { PLAN_APPEAR_MS, PLAN_EASE, PLAN_MOVE_MS, PLAN_TABLE_MS, shortestRot } from './planMotion';
import { SEAT_THEME, seatPalette, zoneColor } from './tokens';

/**
 * Groupe SVG animable. Animated force `collapsable={false}`, que le DOM refuse sur le
 * web : on le retire avant de rendre le <G>. La rotation se fait autour de (0,0),
 * l’origine par défaut (pas d’originX/originY : invalide en attribut DOM sur le web).
 */
const PlanG = forwardRef<G<unknown>, ComponentProps<typeof G> & { collapsable?: boolean }>(
  function PlanG({ collapsable: _collapsable, ...rest }, ref) {
    return <G ref={ref} {...rest} />;
  },
);
const AnimatedG = Animated.createAnimatedComponent(PlanG);

/**
 * Zone touchable d’un élément SVG. Sur iOS / Android : `onPress` de react-native-svg.
 * Sur le web, `onPress` produit des gestionnaires « responder » refusés par le DOM
 * (avertissement onResponderTerminate) et `onClick` n’atteint pas l’élément : on branche
 * donc un écouteur de clic natif directement sur le <g> rendu.
 */
function TapG({ onPress, children }: { onPress?: () => void; children: ReactNode }) {
  const ref = useRef<unknown>(null);
  const handler = useRef(onPress);
  handler.current = onPress;
  const active = !!onPress;
  useEffect(() => {
    if (Platform.OS !== 'web' || !active) return;
    const inst = ref.current as { elementRef?: { current?: Element | null } } | Element | null;
    const el =
      inst && 'addEventListener' in (inst as object)
        ? (inst as Element)
        : ((inst as { elementRef?: { current?: Element | null } } | null)?.elementRef?.current ?? null);
    if (!el) return;
    const onClick = () => handler.current?.();
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [active]);
  if (Platform.OS !== 'web') return <G onPress={onPress}>{children}</G>;
  return (
    <G ref={ref as never} {...(active ? { cursor: 'pointer' } : null)}>
      {children}
    </G>
  );
}

function contentBox(plan: Plan) {
  let x1 = Infinity;
  let y1 = Infinity;
  let x2 = -Infinity;
  let y2 = -Infinity;
  const add = (x: number, y: number, w = 0, h = 0) => {
    x1 = Math.min(x1, x);
    y1 = Math.min(y1, y);
    x2 = Math.max(x2, x + w);
    y2 = Math.max(y2, y + h);
  };
  for (const s of plan.seats) {
    const r = Math.hypot(s.w, s.d) / 2;
    add(s.x - r, s.y - r, r * 2, r * 2);
  }
  for (const t of plan.tables) add(t.box.x, t.box.y, t.box.w, t.box.h);
  for (const e of plan.enclosures) add(e.cx - e.size, e.cy - e.size, e.size * 2, e.size * 2);
  if (plan.front) add(plan.front.x, plan.front.y, plan.front.w, plan.front.h);
  if (!Number.isFinite(x1) || x2 - x1 < 8 || y2 - y1 < 8) {
    return { x: 0, y: 0, w: plan.canvas.w, h: plan.canvas.h };
  }
  const pad = Math.max(12, Math.min(x2 - x1, y2 - y1) * 0.06);
  return { x: x1 - pad, y: y1 - pad, w: x2 - x1 + pad * 2, h: y2 - y1 + pad * 2 };
}

export function NativePlanView({
  plan,
  onToggle,
  accessPaint,
  viewport,
  topInset = 40,
  focusCode,
  occupants,
}: {
  plan: Plan;
  onToggle: (seat: PlanSeat) => void;
  accessPaint?: Map<string, AccessPaint>;
  viewport?: Viewport;
  topInset?: number;
  focusCode?: string;
  /** Prénom affiché sur la place, clé = id du siège dans ce cadre. */
  occupants?: Record<string, string>;
}) {
  const reduceMotion = useReducedMotion();
  const live = !reduceMotion && plan.seats.length <= 48 && plan.tables.length <= 24;
  const fitted = withEntrance(contentBox(plan));
  const box = fitted.box;
  const door = fitted.door;
  const W = Math.max(1, Math.round(viewport?.w || plan.canvas.w));
  const H = Math.max(1, Math.round(viewport?.h || plan.canvas.h));
  const innerH = Math.max(1, H - topInset);
  const scale = Math.min(W / box.w, innerH / box.h);
  const tx = (W - box.w * scale) / 2 - box.x * scale;
  const ty = topInset + (innerH - box.h * scale) / 2 - box.y * scale;
  const rl = Math.max(8, Math.min(12, plan.chair.d * 0.5));
  const seats = useIndexedPool(plan.seats);
  const bands = focusCode ? [] : plan.bands;
  const labels = focusCode ? [] : plan.labels;

  function focusPaint(id: string) {
    const paint = accessPaint?.get(id);
    if (!focusCode) return { paint, dim: false };
    if (paint?.code === focusCode) return { paint, dim: false };
    return { paint: undefined, dim: true };
  }

  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <G transform={`translate(${tx} ${ty}) scale(${scale})`}>
      {bands.map((b, i) => {
        const z = zoneColor(b.zone as ZoneId);
        return (
          <G key={`band${i}`}>
            <Path d={b.d} fill={`${z.line}10`} stroke={`${z.line}73`} strokeWidth={1} strokeDasharray="5 5" />
            <SvgText
              x={b.labelX}
              y={b.labelY}
              fill={z.line}
              fontSize={11}
              fontWeight="600"
              textAnchor={b.anchor === 'start' ? 'start' : 'middle'}
              alignmentBaseline="central"
            >
              {b.text.toUpperCase()}
            </SvgText>
          </G>
        );
      })}

      {labels.map((l, i) => (
        <SvgText
          key={`lv${i}`}
          x={l.x}
          y={l.y}
          fill={SEAT_THEME.ink400}
          fontSize={11}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {l.text.toUpperCase()}
        </SvgText>
      ))}

      <EntranceDoor door={door} />

      {plan.front ? (
        <G>
          <Rect
            x={plan.front.x}
            y={plan.front.y}
            width={plan.front.w}
            height={plan.front.h}
            rx={plan.front.h / 2}
            fill={SEAT_THEME.stage}
            stroke={SEAT_THEME.wall}
            strokeWidth={1}
          />
          <SvgText
            x={plan.front.x + plan.front.w / 2}
            y={plan.front.y + plan.front.h / 2}
            fill={SEAT_THEME.ink400}
            fontSize={10}
            fontWeight="600"
            textAnchor="middle"
            alignmentBaseline="central"
          >
            {plan.front.label.toUpperCase()}
          </SvgText>
        </G>
      ) : null}

      {plan.chair.d >= 5
        ? plan.rowLabels.map((l, i) => (
            <SvgText
              key={`rl${i}`}
              x={l.x}
              y={l.y}
              fill={SEAT_THEME.ink500}
              fontSize={rl}
              fontWeight="600"
              textAnchor="middle"
              alignmentBaseline="central"
            >
              {l.text}
            </SvgText>
          ))
        : null}

      {plan.enclosures.map((e) => {
        const z = zoneColor(focusCode ? 'std' : e.zone);
        const body = <Path d={e.d} fill={`${z.line}1A`} stroke={`${z.line}B3`} strokeWidth={1.25} />;
        return live ? (
          <MotionG key={e.id} x={e.cx} y={e.cy} rot={e.rot} reduce={false} appear>
            {body}
          </MotionG>
        ) : (
          <G key={e.id} x={e.cx} y={e.cy} rotation={e.rot}>
            {body}
          </G>
        );
      })}

      {plan.tables.map((t, i) =>
        live ? (
          <MotionTable key={`t${t.index}`} table={t} index={i} reduce={false} />
        ) : (
          <StaticTable key={`t${t.index}`} table={t} />
        ),
      )}

      {live
        ? seats.map((item, k) => (
            <SeatGlyph
              key={`s${k}`}
              index={k}
              seat={item.item}
              paint={focusPaint(item.item.id).paint}
              dim={focusPaint(item.item.id).dim}
              occupant={occupants?.[item.item.id]}
              gone={item.gone}
              reduce={false}
              onPress={() => {
                if (!item.gone) onToggle(item.item);
              }}
            />
          ))
        : plan.seats.map((seat) => {
            const focused = focusPaint(seat.id);
            return (
            <SeatStatic
              key={seat.id}
              seat={seat}
              paint={focused.paint}
              dim={focused.dim}
              occupant={occupants?.[seat.id]}
              onPress={() => onToggle(seat)}
            />
            );
          })}
      </G>
    </Svg>
  );
}

function withEntrance(box: { x: number; y: number; w: number; h: number }) {
  const w = Math.max(44, Math.min(box.w * 0.2, 86));
  const r = w / 2 - 5;
  const door = { x: box.x + (box.w - w) / 2, y: box.y + box.h, w, h: r + 18 };
  return {
    door,
    box: { ...box, h: box.h + door.h + 8 },
  };
}

function EntranceDoor({ door }: { door: { x: number; y: number; w: number; h: number } }) {
  const { x, y, w } = door;
  const r = w / 2 - 5;
  const wall = SEAT_THEME.ink400;
  const leaf = SEAT_THEME.copper300;
  return (
    <G>
      <Path
        d={`M ${x - w * 0.85} ${y} H ${x} M ${x + w} ${y} H ${x + w + w * 0.85}`}
        stroke={wall}
        strokeWidth={2.25}
        strokeLinecap="square"
      />
      <Path
        d={`M ${x} ${y} L ${x} ${y + r} A ${r} ${r} 0 0 0 ${x + r} ${y}`}
        fill={`${leaf}22`}
        stroke={leaf}
        strokeWidth={1.35}
      />
      <Path
        d={`M ${x + w} ${y} L ${x + w} ${y + r} A ${r} ${r} 0 0 1 ${x + w - r} ${y}`}
        fill={`${leaf}22`}
        stroke={leaf}
        strokeWidth={1.35}
      />
      <SvgText
        x={x + w / 2}
        y={y + r + 14}
        fill={SEAT_THEME.copper100}
        fontSize={11}
        fontWeight="600"
        textAnchor="middle"
      >
        ENTRÉE
      </SvgText>
    </G>
  );
}

function useIndexedPool(items: PlanSeat[]): { item: PlanSeat; gone: boolean }[] {
  const last = useRef(items);
  const [pool, setPool] = useState(() => items.map((item) => ({ item, gone: false })));
  const key = `${items.length}:${items[0]?.id ?? ''}:${items[items.length - 1]?.id ?? ''}`;
  const keyRef = useRef(key);

  useEffect(() => {
    if (keyRef.current === key && last.current.length === items.length) {
      last.current = items;
      setPool((prev) => prev.map((row, i) => (items[i] ? { item: items[i]!, gone: false } : row)));
      return undefined;
    }
    keyRef.current = key;
    const prev = last.current;
    const max = Math.max(prev.length, items.length);
    const next: { item: PlanSeat; gone: boolean }[] = [];
    for (let i = 0; i < max; i++) {
      const cur = items[i];
      const old = prev[i];
      if (cur) next.push({ item: cur, gone: false });
      else if (old) next.push({ item: old, gone: true });
    }
    last.current = items;
    setPool(next);
    if (items.length >= prev.length) return undefined;
    const t = setTimeout(() => {
      last.current = items;
      setPool(items.map((item) => ({ item, gone: false })));
    }, PLAN_MOVE_MS);
    return () => clearTimeout(t);
  }, [items, key]);

  return pool;
}

function MotionG({
  x,
  y,
  rot = 0,
  reduce,
  appear,
  delay = 0,
  children,
}: {
  x: number;
  y: number;
  rot?: number;
  reduce: boolean;
  appear?: boolean;
  delay?: number;
  children: ReactNode;
}) {
  const ax = useRef(new Animated.Value(x)).current;
  const ay = useRef(new Animated.Value(y)).current;
  const ar = useRef(new Animated.Value(rot)).current;
  const opacity = useRef(new Animated.Value(appear && !reduce ? 0 : 1)).current;
  const scale = useRef(new Animated.Value(appear && !reduce ? 0.86 : 1)).current;
  const rotHold = useRef(rot);
  const run = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!appear || reduce) {
      opacity.setValue(1);
      scale.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: PLAN_APPEAR_MS, delay, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(scale, { toValue: 1, duration: PLAN_TABLE_MS, delay, easing: PLAN_EASE, useNativeDriver: false }),
    ]).start();
  }, [appear, delay, opacity, reduce, scale]);

  useEffect(() => {
    const target = shortestRot(rotHold.current, rot);
    rotHold.current = target;
    run.current?.stop();
    if (reduce) {
      ax.setValue(x);
      ay.setValue(y);
      ar.setValue(target);
      return;
    }
    run.current = Animated.parallel([
      Animated.timing(ax, { toValue: x, duration: PLAN_MOVE_MS, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(ay, { toValue: y, duration: PLAN_MOVE_MS, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(ar, { toValue: target, duration: PLAN_MOVE_MS, easing: PLAN_EASE, useNativeDriver: false }),
    ]);
    run.current.start();
    return () => run.current?.stop();
  }, [ax, ay, ar, reduce, rot, x, y]);

  return (
    <AnimatedG x={ax} y={ay} rotation={ar} opacity={opacity} scale={scale}>
      {children}
    </AnimatedG>
  );
}

const MotionTable = memo(function MotionTable({
  table,
  index,
  reduce,
}: {
  table: PlanTable;
  index: number;
  reduce: boolean;
}) {
  const ls = Math.max(10, Math.min(14, table.size * 0.2));
  const sub = table.size >= 64;
  return (
    <MotionG x={table.cx} y={table.cy} reduce={reduce} appear delay={Math.min(index, 8) * 22}>
      <Path
        d={table.d}
        fill={SEAT_THEME.table}
        stroke={SEAT_THEME.tableLine}
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      {table.label && table.size >= 30 ? (
        <SvgText
          x={table.labelX}
          y={table.labelY - (sub ? ls * 0.45 : 0)}
          fill={SEAT_THEME.ink300}
          fontSize={ls}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {table.label}
        </SvgText>
      ) : null}
      {table.label && sub ? (
        <SvgText
          x={table.labelX}
          y={table.labelY + ls * 0.75}
          fill={SEAT_THEME.ink500}
          fontSize={10.5}
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {`${table.count} places`}
        </SvgText>
      ) : null}
    </MotionG>
  );
});

function StaticTable({ table }: { table: PlanTable }) {
  const ls = Math.max(10, Math.min(14, table.size * 0.2));
  const sub = table.size >= 64;
  return (
    <G x={table.cx} y={table.cy}>
      <Path
        d={table.d}
        fill={SEAT_THEME.table}
        stroke={SEAT_THEME.tableLine}
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      {table.label && table.size >= 30 ? (
        <SvgText
          x={table.labelX}
          y={table.labelY - (sub ? ls * 0.45 : 0)}
          fill={SEAT_THEME.ink300}
          fontSize={ls}
          fontWeight="600"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {table.label}
        </SvgText>
      ) : null}
    </G>
  );
}

function seatNumberSize(seat: PlanSeat) {
  return Math.max(7, Math.min(13, Math.min(seat.w, seat.d) * 0.42));
}

function SeatOccupant({ seat, name, color }: { seat: PlanSeat; name?: string; color: string }) {
  const label = seatFirstName(name);
  if (!label || seat.w < 8) return null;
  return (
    <SvgText
      y={seat.d * 0.62}
      fill={color}
      fontSize={Math.max(6, Math.min(8, seat.w * 0.28))}
      fontWeight="600"
      textAnchor="middle"
      alignmentBaseline="central"
    >
      {label}
    </SvgText>
  );
}

function SeatNumber({ seat, color }: { seat: PlanSeat; color: string }) {
  const tiny = seat.w < 8;
  const bodyH = seat.d * 0.72;
  const cy = seat.kind === 'stand' || tiny ? 0 : -seat.d / 2 + bodyH / 2;
  return (
    <SvgText
      y={cy}
      fill={color}
      fontSize={seatNumberSize(seat)}
      fontWeight="700"
      textAnchor="middle"
      alignmentBaseline="central"
    >
      {String(seat.short)}
    </SvgText>
  );
}

function seatFirstName(name?: string) {
  const first = name?.trim().split(/\s+/)[0] ?? '';
  if (!first) return '';
  return first.length > 9 ? `${first.slice(0, 8)}…` : first;
}

function SeatStatic({
  seat,
  paint,
  dim,
  occupant,
  onPress,
}: {
  seat: PlanSeat;
  paint?: AccessPaint;
  dim?: boolean;
  occupant?: string;
  onPress: () => void;
}) {
  const c = seatPalette(seat.state, seat.zone, paint, dim);
  const tiny = seat.w < 8;
  const body = { x: -seat.w / 2, y: -seat.d / 2, w: seat.w, h: seat.d * 0.72, r: Math.min(seat.w * 0.26, 7) };
  const ink = dim ? SEAT_THEME.ink300 : c.text;
  return (
    <G x={seat.x} y={seat.y} rotation={seat.rot}>
      <TapG onPress={onPress}>
      {seat.kind === 'stand' ? (
        <Circle r={seat.w * 0.46} fill={c.fill} stroke={c.line} strokeWidth={1.25} />
      ) : tiny ? (
        <Rect x={-seat.w / 2} y={-seat.d / 2} width={seat.w} height={seat.d} rx={seat.w * 0.25} fill={c.fill} stroke={c.line} strokeWidth={1} />
      ) : (
        <>
          <Rect
            x={-seat.w * 0.4}
            y={seat.d / 2 - seat.d * 0.18}
            width={seat.w * 0.8}
            height={seat.d * 0.18}
            rx={(seat.d * 0.18) / 2}
            fill={c.mark}
          />
          <Rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} fill={c.fill} stroke={c.line} strokeWidth={1.25} />
        </>
      )}
      <SeatNumber seat={seat} color={ink} />
      <SeatOccupant seat={seat} name={occupant} color={ink} />
      </TapG>
    </G>
  );
}

const SeatGlyph = memo(function SeatGlyph({
  index,
  seat,
  paint,
  dim,
  occupant,
  gone,
  reduce,
  onPress,
}: {
  index: number;
  seat: PlanSeat;
  paint?: AccessPaint;
  dim?: boolean;
  occupant?: string;
  gone: boolean;
  reduce: boolean;
  onPress: () => void;
}) {
  const c = seatPalette(seat.state, seat.zone, paint, dim);
  const tiny = seat.w < 8;
  const body = { x: -seat.w / 2, y: -seat.d / 2, w: seat.w, h: seat.d * 0.72, r: Math.min(seat.w * 0.26, 7) };
  const ink = dim ? SEAT_THEME.ink300 : c.text;
  const ax = useRef(new Animated.Value(seat.x)).current;
  const ay = useRef(new Animated.Value(seat.y)).current;
  const ar = useRef(new Animated.Value(seat.rot)).current;
  const opacity = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const scale = useRef(new Animated.Value(reduce ? 1 : 0.82)).current;
  const rotHold = useRef(seat.rot);
  const run = useRef<Animated.CompositeAnimation | null>(null);
  const appeared = useRef(false);

  useEffect(() => {
    if (appeared.current) return;
    appeared.current = true;
    if (reduce) {
      opacity.setValue(1);
      scale.setValue(1);
      return;
    }
    const delay = Math.min(index, 10) * 16;
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: PLAN_APPEAR_MS, delay, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(scale, { toValue: 1, duration: PLAN_TABLE_MS, delay, easing: PLAN_EASE, useNativeDriver: false }),
    ]).start();
  }, [index, opacity, reduce, scale]);

  useEffect(() => {
    const target = shortestRot(rotHold.current, seat.rot);
    rotHold.current = target;
    run.current?.stop();
    if (reduce) {
      ax.setValue(seat.x);
      ay.setValue(seat.y);
      ar.setValue(target);
      opacity.setValue(gone ? 0 : 1);
      scale.setValue(gone ? 0.86 : 1);
      return;
    }
    run.current = Animated.parallel([
      Animated.timing(ax, { toValue: seat.x, duration: PLAN_MOVE_MS, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(ay, { toValue: seat.y, duration: PLAN_MOVE_MS, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(ar, { toValue: target, duration: PLAN_MOVE_MS, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(opacity, { toValue: gone ? 0 : 1, duration: PLAN_APPEAR_MS, easing: PLAN_EASE, useNativeDriver: false }),
      Animated.timing(scale, { toValue: gone ? 0.86 : 1, duration: PLAN_TABLE_MS, easing: PLAN_EASE, useNativeDriver: false }),
    ]);
    run.current.start();
    return () => run.current?.stop();
  }, [ar, ax, ay, gone, opacity, reduce, scale, seat.rot, seat.x, seat.y]);

  return (
    <AnimatedG
      x={ax}
      y={ay}
      rotation={ar}
      opacity={opacity}
      scale={scale}
    >
      <TapG onPress={gone ? undefined : onPress}>
      {seat.kind === 'stand' ? (
        <Circle r={seat.w * 0.46} fill={c.fill} stroke={c.line} strokeWidth={1.25} />
      ) : tiny ? (
        <Rect x={-seat.w / 2} y={-seat.d / 2} width={seat.w} height={seat.d} rx={seat.w * 0.25} fill={c.fill} stroke={c.line} strokeWidth={1} />
      ) : (
        <>
          <Rect
            x={-seat.w * 0.4}
            y={seat.d / 2 - seat.d * 0.18}
            width={seat.w * 0.8}
            height={seat.d * 0.18}
            rx={(seat.d * 0.18) / 2}
            fill={c.mark}
          />
          <Rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} fill={c.fill} stroke={c.line} strokeWidth={1.25} />
        </>
      )}
      <SeatNumber seat={seat} color={ink} />
      <SeatOccupant seat={seat} name={occupant} color={ink} />
      </TapG>
    </AnimatedG>
  );
});
