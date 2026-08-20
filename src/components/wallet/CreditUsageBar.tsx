import { cn } from '@/lib/cn';
import type { CreditHealth } from '@/lib/credit-display';

type Props = {
  usedPct: number;
  health?: CreditHealth;
  showLegend?: boolean;
  used?: number;
  remaining?: number;
};

const barTone: Record<CreditHealth, string> = {
  healthy: 'from-amber-400 to-blue-400',
  medium: 'from-amber-400 to-amber-500',
  low: 'from-orange-400 to-red-400',
  empty: 'from-red-500 to-red-600',
};

export function CreditUsageBar({ usedPct, health = 'healthy', showLegend, used, remaining }: Props) {
  const clamped = Math.min(100, Math.max(0, usedPct));

  return (
    <div className="space-y-2">
      {showLegend ? (
        <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
          <span>Consommation</span>
          <span className="font-mono tabular-nums">{clamped}%</span>
        </div>
      ) : null}
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out', barTone[health])}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLegend && used != null && remaining != null ? (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            <span className="font-mono tabular-nums text-foreground">{used.toLocaleString('fr-FR')}</span> utilisés
          </span>
          <span>
            <span className="font-mono tabular-nums text-amber-400">{remaining.toLocaleString('fr-FR')}</span> restants
          </span>
        </div>
      ) : null}
    </div>
  );
}
