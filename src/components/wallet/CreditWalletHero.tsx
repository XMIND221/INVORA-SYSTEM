import { AlertTriangle, Coins, Wallet, Zap, TrendingDown, TrendingUp } from 'lucide-react';
import type { InvoraCreditBalance } from '@/services/credit-purchase.service';
import { CreditUsageBar } from '@/components/wallet/CreditUsageBar';
import {
  creditHealthMessage,
  formatCredits,
  getCreditUsageStats,
} from '@/lib/credit-display';
import { cn } from '@/lib/cn';

type Props = {
  balance: InvoraCreditBalance;
  loading?: boolean;
};

function UsageRing({ usedPct }: { usedPct: number }) {
  const size = 100;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - usedPct / 100);

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#walletRing)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={off}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
        <defs>
          <linearGradient id="walletRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E8C547" />
            <stop offset="100%" stopColor="#6B8EFF" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-semibold font-mono tabular-nums text-foreground">{usedPct}%</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">utilisés</span>
      </div>
    </div>
  );
}

export function CreditWalletHero({ balance, loading }: Props) {
  const stats = getCreditUsageStats(balance);
  const healthMsg = creditHealthMessage(stats.health);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1c1830] via-[#14141c] to-[#0a0a0f] p-6 shadow-[0_0_60px_-12px_rgba(107,142,255,0.25)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative space-y-5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5">
            <Wallet className="h-3.5 w-3.5 text-amber-400" />
          </span>
          Portefeuille INVORA
          <span className="ml-auto rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400">
            Live
          </span>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 animate-pulse rounded-xl bg-white/5" />
            <div className="h-2 animate-pulse rounded-full bg-white/5" />
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Solde disponible</p>
                <div className="mt-1 flex flex-wrap items-end gap-2">
                  <p className="bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 bg-clip-text font-mono text-5xl font-bold tabular-nums tracking-tight text-transparent">
                    {formatCredits(balance.remaining)}
                  </p>
                  <span className="mb-2 inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-amber-300">
                    <Coins className="h-3 w-3" />
                    crédits
                  </span>
                </div>
              </div>
              <UsageRing usedPct={stats.usedPct} />
            </div>

            <CreditUsageBar
              usedPct={stats.usedPct}
              health={stats.health}
              showLegend
              used={balance.used}
              remaining={balance.remaining}
            />
          </>
        )}

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { icon: TrendingUp, label: 'Achetés', value: balance.purchased, accent: 'text-foreground' },
            { icon: TrendingDown, label: 'Consommés', value: balance.used, accent: 'text-blue-300' },
            { icon: Zap, label: 'Restants', value: balance.remaining, accent: 'text-amber-400' },
          ].map(({ icon: Icon, label, value, accent }) => (
            <div
              key={label}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-3 backdrop-blur-sm sm:px-3"
            >
              <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-muted-foreground sm:text-[10px]">
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{label}</span>
              </div>
              <p className={cn('mt-1 font-mono text-lg font-semibold tabular-nums sm:text-xl', accent)}>
                {loading ? '—' : formatCredits(value)}
              </p>
            </div>
          ))}
        </div>

        {!loading && healthMsg ? (
          <div
            className={cn(
              'flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs',
              stats.health === 'empty' || stats.health === 'low'
                ? 'border-orange-500/30 bg-orange-500/10 text-orange-200'
                : 'border-amber-500/25 bg-amber-500/8 text-amber-100/90',
            )}
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{healthMsg}</span>
          </div>
        ) : null}

        <p className="text-xs text-muted-foreground/80">
          1 accès distribué = 1 crédit consommé · Mise à jour en temps réel après paiement PayTech
        </p>
      </div>
    </section>
  );
}
