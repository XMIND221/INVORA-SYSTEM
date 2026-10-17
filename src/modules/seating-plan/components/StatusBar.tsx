// @ts-nocheck
/* Ligne d'état sous le plan : résumé, dimensions calculées, échelle, survol, légende, contrôle géométrique. */
import type { Plan, PlanSeat, PlanStats, Validation } from '../seating';
import { IconCheck, IconCross } from './icons';
import { ZoomControls } from './ZoomControls';

interface StatusBarProps {
  plan: Plan; stats: PlanStats; check: Validation; hover: PlanSeat | null;
  zoom: number; onZoom: (zoom: number) => void;
}

const fr = (n: number) => n.toFixed(1).replace('.', ',');
const n = (v: number) => v.toLocaleString('fr-FR');

function Swatch({ fill, line, label }: { fill: string; line: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: fill, boxShadow: `inset 0 0 0 1.25px ${line}` }} />{label}
    </span>
  );
}

export function StatusBar({ plan, stats, check, hover, zoom, onZoom }: StatusBarProps) {
  const hoverText = hover
    ? `${hover.name} · ${hover.state === 'off' ? 'indisponible' : hover.state === 'free' ? 'libre' : 'disponible'}`
    : stats.blocked
      ? `${stats.blocked} indisponible${stats.blocked > 1 ? 's' : ''} · touchez un siège pour le rétablir`
      : 'Touchez un siège pour le bloquer';
  const legend = stats.zones.length > 1 || plan.free > 0 || plan.off > 0;

  return (
    <div className="flex min-h-6 flex-none flex-wrap items-center gap-x-4 gap-y-1.5 px-0.5 text-xs text-ink-500 tabular-nums">
      <span className="text-ink-300" data-testid="summary">{plan.summary}</span>
      <span title="Emprise au sol du mobilier">{fr(plan.footprint.w)} × {fr(plan.footprint.h)} m</span>
      {plan.extended && <span className="rounded-[6px] bg-copper-800 px-2.5 py-0.5 text-[11px] text-copper-100">Plan dense · agrandi, faites défiler</span>}
      {stats.unplaced > 0 && (
        <span className="rounded-[6px] bg-copper-800 px-2.5 py-0.5 text-[11px] text-copper-100">
          {n(stats.unplaced)} invité{stats.unplaced > 1 ? 's' : ''} de zone sans place : ajoutez une table
        </span>
      )}
      {plan.overCapacity && plan.venue.cap && (
        <span className="rounded-[6px] bg-copper-800 px-2.5 py-0.5 text-[11px] text-copper-100">Au-delà de la capacité du lieu ({n(plan.venue.cap)})</span>
      )}

      <span className="ml-auto inline-flex flex-wrap items-center gap-x-3.5 gap-y-1">
        <span aria-live="polite" className="block max-w-[60vw] truncate text-right text-ink-300 sm:max-w-[300px]">{hoverText}</span>
        {legend && stats.zones.map((z) => (
          <Swatch key={z.id} fill={`var(--z-${z.id}-fill)`} line={`var(--z-${z.id})`} label={stats.zones.length > 1 ? `${z.label} ${n(z.seated)}` : 'Disponible'} />
        ))}
        {plan.free > 0 && <Swatch fill="var(--inv-free)" line="var(--color-ink-600)" label={`Libre ${n(plan.free)}`} />}
        {plan.off > 0 && <Swatch fill="var(--inv-seat-off)" line="var(--color-ink-700)" label={`Bloqué ${n(plan.off)}`} />}
      </span>
      <ZoomControls zoom={zoom} fitZoom={plan.fitZoom} onZoom={onZoom} />
      <span title={check.checks.map((c) => `${c.pass ? '✓' : '✗'} ${c.label}`).join('\n')} data-testid="geometry"
        className={'inline-flex items-center gap-1.5 ' + (check.ok ? 'text-ink-400' : 'text-copper-300')}>
        {check.ok ? <IconCheck /> : <IconCross />}
        {check.ok ? 'Plan conforme' : `${check.issues} conflit${check.issues > 1 ? 's' : ''}`}
      </span>
    </div>
  );
}
