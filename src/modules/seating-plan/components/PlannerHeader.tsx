// @ts-nocheck
/* En-tête discret : marque, titre et chiffres clés (tous calculés depuis le plan réel). */
import type { Plan, PlanStats } from '../seating';

interface PlannerHeaderProps { plan: Plan | null; stats: PlanStats | null }

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-xs text-ink-500">{label}</dt>
      <dd className={'m-0 text-[17px] font-semibold ' + (accent ? 'text-copper-300' : '')} data-stat={label}>{value}</dd>
    </div>
  );
}

const n = (v: number) => v.toLocaleString('fr-FR');

export function PlannerHeader({ plan, stats }: PlannerHeaderProps) {
  return (
    <header className="flex flex-none flex-wrap items-center justify-between gap-x-6 gap-y-1.5">
      <div className="flex min-w-0 items-center gap-3.5">
        <div title="INVORA — The new era of digital access" className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-ink-400">
          <span className="h-2 w-2 rounded-full bg-copper shadow-[0_0_10px_var(--color-copper-600)]" />
          <span>INVORA</span>
        </div>
        <span className="h-[18px] w-px bg-inv-divider" />
        <h1 className="m-0 text-lg leading-tight font-medium tracking-[-0.01em]">Plan de salle</h1>
      </div>
      {stats && plan && (
        <dl className="m-0 flex flex-wrap items-baseline gap-x-5 gap-y-1 tabular-nums">
          <Stat label="Capacité totale" value={n(stats.capacity)} />
          <Stat label="Disponibles" value={n(stats.available)} accent />
          {stats.groups && <Stat label={stats.groups.label} value={n(stats.groups.value)} />}
          {plan.mode === 'guests' && <Stat label="Invités placés" value={`${n(stats.assigned)} / ${n(stats.guests)}`} />}
        </dl>
      )}
    </header>
  );
}
