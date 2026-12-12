import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import { SEVERITY, riskLevel, type Severity } from '@/components/admin/adminAccessLabels';

type Tone = 'neutral' | 'gold' | 'success' | 'warning' | 'danger' | 'info';

const TONE: Record<Tone, { text: string; icon: string }> = {
  neutral: { text: 'text-[var(--admin-fg)]', icon: 'bg-white/[0.06] text-[var(--admin-muted)]' },
  gold: { text: 'text-[var(--admin-gold)]', icon: 'bg-[var(--admin-gold-soft)] text-[var(--admin-gold)]' },
  success: { text: 'text-emerald-300', icon: 'bg-emerald-400/10 text-emerald-300' },
  warning: { text: 'text-amber-300', icon: 'bg-amber-400/10 text-amber-300' },
  danger: { text: 'text-rose-300', icon: 'bg-rose-400/10 text-rose-300' },
  info: { text: 'text-sky-300', icon: 'bg-sky-400/10 text-sky-300' },
};

/** Carte chiffre clé, cliquable si `to` est fourni. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
  to,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  to?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-[var(--admin-muted)]">{label}</p>
        {Icon ? (
          <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${TONE[tone].icon}`}>
            <Icon className="size-4" />
          </span>
        ) : null}
      </div>
      <p className={`mt-2 text-[26px] font-semibold leading-none tracking-tight tabular-nums ${TONE[tone].text}`}>
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-[var(--admin-muted)]">{hint}</p> : null}
      {to ? (
        <ArrowUpRight className="absolute bottom-4 right-4 size-4 text-[var(--admin-faint)] transition group-hover:text-[var(--admin-fg)]" />
      ) : null}
    </>
  );
  if (to) {
    return (
      <Link to={to} className="admin-card admin-card-interactive group relative block p-4">
        {body}
      </Link>
    );
  }
  return <div className="admin-card relative p-4">{body}</div>;
}

/** Jauge circulaire du score de risque (0–100). */
export function RiskGauge({ score, size = 132 }: { score: number; size?: number }) {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const level = riskLevel(score);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={level.color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={`${String(c * pct)} ${String(c)}`}
          style={{ transition: 'stroke-dasharray 0.6s ease', filter: `drop-shadow(0 0 8px ${level.color}55)` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-3xl font-semibold tabular-nums" style={{ color: level.color }}>
            {score}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--admin-muted)]">sur 100</p>
        </div>
      </div>
    </div>
  );
}

export function SeverityPill({ severity }: { severity: Severity }) {
  const s = SEVERITY[severity];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={{ color: s.color, background: s.bg }}
    >
      <span className="size-1.5 rounded-full" style={{ background: s.ring }} />
      {s.label}
    </span>
  );
}

/** En-tête de bloc : titre + aide + actions. */
export function SectionHeader({ title, hint, actions }: { title: string; hint?: string; actions?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-[var(--admin-fg)]">{title}</h2>
        {hint ? <p className="mt-0.5 text-xs text-[var(--admin-muted)]">{hint}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** Sélecteur segmenté (périodes, filtres). */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[var(--admin-border)] bg-black/30 p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          data-active={o.value === value}
          onClick={() => {
            onChange(o.value);
          }}
          className="admin-tab"
        >
          {o.label}
          {o.count != null ? (
            <span className="rounded-md bg-white/[0.07] px-1.5 text-[11px] tabular-nums text-[var(--admin-muted)]">
              {o.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}
