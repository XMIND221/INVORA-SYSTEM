import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, CreditCard, History, RefreshCw } from 'lucide-react';
import type { CreditLedgerEntry, CreditPurchaseRecord } from '@/services/credit-purchase.service';
import { formatFcfa, formatPaymentMethodLabel } from '@/services/credit-purchase.service';
import { formatCredits } from '@/lib/credit-display';
import { cn } from '@/lib/cn';

type Tab = 'purchases' | 'ledger';

type Props = {
  history: CreditPurchaseRecord[];
  ledger: CreditLedgerEntry[];
  historyLoading?: boolean;
  ledgerLoading?: boolean;
  onRefresh?: () => void;
};

function statusLabel(status: string): string {
  switch (status) {
    case 'completed':
      return 'Payé';
    case 'pending':
      return 'En attente';
    case 'processing':
      return 'En cours';
    case 'cancelled':
      return 'Annulé';
    case 'failed':
      return 'Échoué';
    default:
      return status;
  }
}

function statusTone(status: string): string {
  switch (status) {
    case 'completed':
      return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
    case 'pending':
    case 'processing':
      return 'text-amber-400 bg-amber-500/10 border-amber-500/25';
    default:
      return 'text-muted-foreground bg-white/5 border-white/10';
  }
}

function txTypeLabel(txType: string): string {
  switch (txType) {
    case 'purchase':
      return 'Achat';
    case 'consumption':
      return 'Consommation';
    case 'adjustment':
      return 'Ajustement';
    case 'refund':
      return 'Remboursement';
    default:
      return txType;
  }
}

export function CreditWalletActivity({
  history,
  ledger,
  historyLoading,
  ledgerLoading,
  onRefresh,
}: Props) {
  const [tab, setTab] = useState<Tab>('purchases');

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-medium uppercase tracking-[0.15em] text-muted-foreground">
            Activité
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-card/80 p-0.5">
            {(
              [
                ['purchases', 'Achats PayTech'],
                ['ledger', 'Mouvements'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  tab === id
                    ? 'bg-white/10 text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted/30 hover:text-foreground"
              title="Actualiser"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card/50 backdrop-blur-sm">
        {tab === 'purchases' ? (
          historyLoading ? (
            <div className="space-y-2 p-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg bg-muted/20" />
              ))}
            </div>
          ) : history.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Aucun achat pour le moment.
            </p>
          ) : (
            <ul className="divide-y divide-border/80">
              {history.map((row) => (
                <li key={row.id} className="flex items-start gap-4 px-4 py-4">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-emerald-500/10">
                    <CreditCard className="h-4 w-4 text-emerald-400" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-medium">
                        {row.packLabel ?? `${formatCredits(row.credits)} crédits`}
                      </p>
                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium',
                          statusTone(row.status),
                        )}
                      >
                        {statusLabel(row.status)}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      Réf. {row.refCommand}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {new Date(row.paidAt ?? row.createdAt).toLocaleString('fr-FR')} ·{' '}
                      <span className="text-foreground">{formatFcfa(row.amountFcfa)}</span> ·{' '}
                      {formatCredits(row.credits)} crédits · {formatPaymentMethodLabel(row.paymentMethod)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : ledgerLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-muted/20" />
            ))}
          </div>
        ) : ledger.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            Aucun mouvement crédit enregistré.
          </p>
        ) : (
          <ul className="divide-y divide-border/80">
            {ledger.map((row) => {
              const creditIn = row.credits > 0;
              return (
                <li key={row.id} className="flex items-center gap-4 px-4 py-3.5">
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                      creditIn
                        ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                        : 'border-blue-500/25 bg-blue-500/10 text-blue-300',
                    )}
                  >
                    {creditIn ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {creditIn ? '+' : ''}
                      {formatCredits(Math.abs(row.credits))} crédits
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {txTypeLabel(row.txType)} ·{' '}
                      {new Date(row.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-sm tabular-nums text-muted-foreground">
                    Solde {formatCredits(row.balanceAfter)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
