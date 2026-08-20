import { ArrowRight, Sparkles } from 'lucide-react';
import type { CreditPack } from '@/services/credit-purchase.service';
import { formatFcfa } from '@/services/credit-purchase.service';
import { formatCredits } from '@/lib/credit-display';
import { cn } from '@/lib/cn';

type Props = {
  packs: CreditPack[];
  loading?: boolean;
  busyPackId: string | null;
  onBuy: (packId: string) => void;
};

function unitPrice(pack: CreditPack): number {
  return pack.credits > 0 ? Math.round(pack.priceFcfa / pack.credits) : 0;
}

function findBestValuePackId(packs: CreditPack[]): string | null {
  if (packs.length === 0) return null;
  let best = packs[0];
  let bestUnit = unitPrice(best);
  for (const pack of packs) {
    const u = unitPrice(pack);
    if (u < bestUnit) {
      best = pack;
      bestUnit = u;
    }
  }
  return best.id;
}

export function CreditPackGrid({ packs, loading, busyPackId, onBuy }: Props) {
  const bestId = findBestValuePackId(packs);

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-muted/30" />
        ))}
      </div>
    );
  }

  if (packs.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        Offres indisponibles pour le moment.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {packs.map((pack) => {
        const isBest = pack.id === bestId;
        const busy = busyPackId === pack.id;
        const disabled = busyPackId != null;

        return (
          <button
            key={pack.id}
            type="button"
            disabled={disabled}
            onClick={() => onBuy(pack.id)}
            className={cn(
              'group flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors',
              'hover:bg-muted/20 disabled:opacity-60',
              isBest
                ? 'border-amber-500/35 bg-amber-500/5'
                : 'border-border bg-card/40',
            )}
          >
            <div className="flex w-12 shrink-0 flex-col items-center">
              <span className="font-mono text-lg font-semibold tabular-nums text-amber-400">
                {formatCredits(pack.credits)}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground">cr</span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                  {formatFcfa(pack.priceFcfa)}
                </span>
                {isBest ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-amber-300">
                    <Sparkles className="h-2.5 w-2.5" />
                    Best
                  </span>
                ) : null}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {formatFcfa(unitPrice(pack))} / crédit · PayTech
              </p>
            </div>

            <span className="shrink-0 text-sm text-amber-400/90">
              {busy ? '…' : <ArrowRight className="h-4 w-4" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
