// @ts-nocheck
/* Rendu SVG d'un plan calculé — ne calcule aucune géométrie.
 *  - sièges mémoïsés (React.memo) : seuls les sièges modifiés sont redessinés ;
 *  - clés stables par index : au changement de disposition, les sièges glissent vers leur nouvelle place ;
 *  - événements délégués sur le <svg>, survol par une seule surcouche. */
import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type MouseEvent } from 'react';
import type { Plan, PlanSeat, SeatState, ZoneId } from '../seating';

const EASE = 'cubic-bezier(.22,.8,.24,1)', DUR = 460;

export interface PlanViewProps {
  plan: Plan;
  /** Désactive les transitions (préférence « réduire les animations », redimensionnement). */
  noTransition?: boolean;
  noAppear?: boolean;
  showNumbers?: boolean;
  showGrid?: boolean;
  onToggle?: (seat: PlanSeat) => void;
  onHover?: (seat: PlanSeat | null) => void;
}

interface Palette { fill: string; line: string; mark: string; text: string }
function palette(state: SeatState, zone: ZoneId, hot: boolean): Palette {
  if (state === 'off') return hot
    ? { fill: 'var(--color-ink-800)', line: 'var(--color-ink-300)', mark: 'var(--color-ink-500)', text: 'var(--color-ink-200)' }
    : { fill: 'var(--inv-seat-off)', line: 'var(--color-ink-700)', mark: 'var(--color-ink-700)', text: 'var(--color-ink-500)' };
  if (state === 'free') return hot
    ? { fill: 'var(--color-ink-800)', line: 'var(--color-ink-200)', mark: 'var(--color-ink-400)', text: 'var(--color-ink-100)' }
    : { fill: 'var(--inv-free)', line: 'var(--color-ink-600)', mark: 'var(--color-ink-700)', text: 'var(--color-ink-500)' };
  const z = `var(--z-${zone})`, f = `var(--z-${zone}-fill)`;
  return hot
    ? { fill: `color-mix(in oklab, ${z} 42%, ${f})`, line: 'var(--color-ink-100)', mark: z, text: 'var(--color-ink-100)' }
    : { fill: f, line: z, mark: z, text: z };
}

interface SeatGlyphProps {
  index: number; x: number; y: number; rot: number; w: number; d: number;
  kind: PlanSeat['kind']; state: SeatState; zone: ZoneId; short: number; name: string;
  numbers: boolean; move: string; appear: string; hot?: boolean;
}

/** Un siège : dossier + assise (chaise) ou disque (invité debout), numéro ou croix d'indisponibilité. */
const SeatGlyph = memo(function SeatGlyph(p: SeatGlyphProps) {
  const c = palette(p.state, p.zone, !!p.hot);
  const tiny = p.w < 8;
  const body = { x: -p.w / 2, y: -p.d / 2, w: p.w, h: p.d * 0.72, r: Math.min(p.w * 0.26, 7) };
  const cy = p.kind === 'stand' || tiny ? 0 : body.y + body.h / 2;
  const fs = Math.max(8, Math.min(12, p.w * 0.36));
  const ex = Math.min(p.w, p.d) * 0.2;
  const style: CSSProperties = {
    transform: `translate(${p.x}px,${p.y}px) rotate(${p.rot}deg)`, transition: p.move, animation: p.appear,
    cursor: 'pointer', pointerEvents: p.hot ? 'none' : undefined
  };
  const label = `${p.name}, ${p.state === 'off' ? 'indisponible' : p.state === 'free' ? 'libre' : 'disponible'}`;
  return (
    <g data-seat={p.hot ? undefined : p.index} role={p.hot ? undefined : 'button'} aria-label={p.hot ? undefined : label}
      aria-pressed={p.hot ? undefined : p.state === 'off'} aria-hidden={p.hot || undefined} style={style}>
      {p.hot && <circle r={Math.max(p.w, p.d) * 0.5 + 3} fill="none" stroke="var(--color-ink-200)" strokeWidth={1} strokeDasharray="2 2" opacity={tiny ? 1 : 0} />}
      {p.kind === 'stand' ? (
        <circle r={p.w * 0.46} style={{ fill: c.fill, stroke: c.line, strokeWidth: 1.25 }} />
      ) : tiny ? (
        <rect x={-p.w / 2} y={-p.d / 2} width={p.w} height={p.d} rx={p.w * 0.25} style={{ fill: c.line }} />
      ) : (
        <>
          <rect x={-p.w * 0.4} y={p.d / 2 - p.d * 0.18} width={p.w * 0.8} height={p.d * 0.18} rx={(p.d * 0.18) / 2} style={{ fill: c.mark }} />
          <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} style={{ fill: c.fill, stroke: c.line, strokeWidth: 1.25 }} />
        </>
      )}
      {p.state === 'off' && !tiny ? (
        <path d={`M${-ex} ${cy - ex}L${ex} ${cy + ex}M${ex} ${cy - ex}L${-ex} ${cy + ex}`} style={{ stroke: c.text, strokeWidth: 1.5, strokeLinecap: 'round', pointerEvents: 'none' }} />
      ) : p.numbers && !tiny && p.kind !== 'stand' ? (
        <text textAnchor="middle" dominantBaseline="central"
          style={{ transform: `translate(0px,${cy}px) rotate(${-p.rot}deg)`, transition: p.move, fontSize: fs, fontWeight: 600, fontFamily: 'var(--inv-font)', fontVariantNumeric: 'tabular-nums', fill: c.text, pointerEvents: 'none' }}>
          {p.short}
        </text>
      ) : null}
    </g>
  );
});

export function PlanView({ plan, noTransition, noAppear, showNumbers = true, showGrid = true, onToggle, onHover }: PlanViewProps) {
  const [hot, setHot] = useState(-1);
  const rotMemo = useRef<number[]>([]);
  const W = plan.canvas.w, H = plan.canvas.h, s = plan.scale;
  const move = noTransition ? 'none' : `transform ${DUR}ms ${EASE}`;
  const morph = noTransition ? 'none' : `d ${DUR}ms ${EASE}`;
  const appear = noAppear ? 'none' : `invFadeIn 360ms ${EASE} both`;
  const tableIn = noAppear ? 'none' : `invTableIn 420ms ${EASE} both`;
  const numbers = showNumbers && plan.chair.w >= 19;
  const font = 'var(--inv-font)';
  // Halo couleur salle : les libellés restent lisibles au-dessus des sièges et des loges.
  const halo = { stroke: 'var(--inv-room)', strokeWidth: 4, strokeLinejoin: 'round', paintOrder: 'stroke' } as CSSProperties;

  useEffect(() => { setHot(-1); onHover?.(null); }, [plan]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rotation la plus courte depuis l'angle précédent (pas de tour complet pendant l'animation).
  const rots = plan.seats.map((q, k) => {
    const prev = rotMemo.current[k];
    return prev === undefined ? q.rot : q.rot + 360 * Math.round((prev - q.rot) / 360);
  });
  useEffect(() => { rotMemo.current = rots; });

  const seatAt = (e: { target: EventTarget }) => {
    const el = (e.target as Element).closest?.('[data-seat]');
    return el ? Number(el.getAttribute('data-seat')) : -1;
  };
  const onOver = (e: PointerEvent<SVGSVGElement>) => {
    const k = seatAt(e);
    if (k === hot) return;
    setHot(k);
    onHover?.(k >= 0 ? plan.seats[k] : null);
  };
  const onLeave = () => { if (hot !== -1) { setHot(-1); onHover?.(null); } };
  const onClick = (e: MouseEvent<SVGSVGElement>) => { const k = seatAt(e); if (k >= 0) onToggle?.(plan.seats[k]); };
  const hs = hot >= 0 ? plan.seats[hot] : null;
  const rl = Math.max(8, Math.min(12, plan.chair.d * 0.5));

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Plan de salle, ${plan.capacity} sièges`}
      onPointerOver={onOver} onPointerLeave={onLeave} onClick={onClick}
      style={{ display: 'block', touchAction: 'manipulation', userSelect: 'none', WebkitUserSelect: 'none' }}>
      <defs>
        <pattern id="inv-grid" width={s} height={s} patternUnits="userSpaceOnUse" x={plan.area.x} y={plan.area.y}>
          <circle cx={1} cy={1} r={0.9} style={{ fill: 'var(--inv-grid)' }} />
        </pattern>
      </defs>
      {showGrid && s >= 10 && <rect x={0} y={0} width={W} height={H} fill="url(#inv-grid)" />}

      {plan.bands.map((b, i) => {
        const z = `var(--z-${b.zone})`;
        return (
          <g key={`band${i}`} aria-hidden="true">
            <path d={b.d} style={{ fill: `color-mix(in srgb, ${z} 6%, transparent)`, stroke: `color-mix(in srgb, ${z} 45%, transparent)`, strokeWidth: 1, strokeDasharray: '5 5' }} />
            <text x={b.labelX} y={b.labelY} textAnchor={b.anchor} dominantBaseline="central"
              style={{ ...halo, fill: z, fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', fontFamily: font, fontVariantNumeric: 'tabular-nums' }}>{b.text.toUpperCase()}</text>
          </g>
        );
      })}
      {plan.labels.map((l, i) => (
        <text key={`lv${i}`} x={l.x} y={l.y} textAnchor="middle" dominantBaseline="central" aria-hidden="true"
          style={{ ...halo, fill: 'var(--color-ink-400)', fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', fontFamily: font }}>{l.text.toUpperCase()}</text>
      ))}

      {plan.front && (
        <g aria-hidden="true">
          <rect x={plan.front.x} y={plan.front.y} width={plan.front.w} height={plan.front.h} rx={plan.front.h / 2} style={{ fill: 'var(--inv-stage)', stroke: 'var(--inv-wall)', strokeWidth: 1 }} />
          <text x={plan.front.x + plan.front.w / 2} y={plan.front.y + plan.front.h / 2} textAnchor="middle" dominantBaseline="central"
            style={{ fill: 'var(--color-ink-400)', fontSize: 10, fontWeight: 600, letterSpacing: '0.2em', fontFamily: font }}>{plan.front.label.toUpperCase()}</text>
        </g>
      )}

      {plan.chair.d >= 5 && plan.rowLabels.map((l, i) => (
        <text key={`rl${i}`} x={l.x} y={l.y} textAnchor="middle" dominantBaseline="central" aria-hidden="true"
          style={{ fill: 'var(--color-ink-500)', fontSize: rl, fontWeight: 600, fontFamily: font }}>{l.text}</text>
      ))}

      {plan.enclosures.map((e) => {
        const z = `var(--z-${e.zone})`;
        return (
          <g key={e.id} aria-hidden="true" style={{ transform: `translate(${e.cx}px,${e.cy}px) rotate(${e.rot}deg)`, transition: move, animation: appear }}>
            <path d={e.d} style={{ fill: `color-mix(in srgb, ${z} 10%, transparent)`, stroke: `color-mix(in srgb, ${z} 70%, transparent)`, strokeWidth: 1.25 }} />
          </g>
        );
      })}

      {plan.tables.map((t) => {
        const ls = Math.max(10, Math.min(14, t.size * 0.2)), sub = t.size >= 64;
        return (
          <g key={`t${t.index}`} aria-hidden="true" data-table={t.id} style={{ transform: `translate(${t.cx}px,${t.cy}px)`, transition: move }}>
            <g style={{ animation: tableIn }}>
              <path d={t.d} style={{ d: `path("${t.d}")`, transition: morph, fill: 'var(--inv-table)', stroke: 'var(--inv-table-line)', strokeWidth: 1.25, strokeLinejoin: 'round' } as CSSProperties} />
              {t.label && t.size >= 30 && (
                <text x={t.labelX} y={t.labelY - (sub ? ls * 0.45 : 0)} textAnchor="middle" dominantBaseline="central"
                  style={{ fill: 'var(--color-ink-300)', fontSize: ls, fontWeight: 600, fontFamily: font, fontVariantNumeric: 'tabular-nums', pointerEvents: 'none' }}>{t.label}</text>
              )}
              {t.label && sub && (
                <text x={t.labelX} y={t.labelY + ls * 0.75} textAnchor="middle" dominantBaseline="central"
                  style={{ fill: 'var(--color-ink-500)', fontSize: 10.5, fontFamily: font, pointerEvents: 'none' }}>{t.count} places</text>
              )}
            </g>
          </g>
        );
      })}

      {plan.seats.map((q, k) => (
        <SeatGlyph key={`s${k}`} index={k} x={q.x} y={q.y} rot={rots[k]} w={q.w} d={q.d} kind={q.kind} state={q.state} zone={q.zone}
          short={q.short} name={q.name} numbers={numbers} move={move} appear={appear} />
      ))}

      {hs && (
        <SeatGlyph index={hot} x={hs.x} y={hs.y} rot={rots[hot]} w={hs.w} d={hs.d} kind={hs.kind} state={hs.state} zone={hs.zone}
          short={hs.short} name={hs.name} numbers={numbers || hs.state === 'off'} move="none" appear="none" hot />
      )}
    </svg>
  );
}
