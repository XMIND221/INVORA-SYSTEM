import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AdminBadge, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi';
import { formatFcfa } from '@/services/credit-purchase.service';
import {
  fetchPendingPayoutsAdmin,
  markOrganizerPayoutPaid,
  markPartnerWithdrawalPaid,
  reviewOrganizerPayout,
  reviewPartnerWithdrawal,
  type AdminPayoutRow,
} from '@/services/finance.service';

type PayoutFilter = 'all' | 'pending' | 'approved';

export default function AdminPayoutsShellPage() {
  const [rows, setRows] = useState<AdminPayoutRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<PayoutFilter>('all');
  const [providerRefs, setProviderRefs] = useState<Record<string, string>>({});

  const reload = () => {
    setLoading(true);
    void fetchPendingPayoutsAdmin()
      .then(setRows)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    reload();
  }, []);

  const visible = rows.filter((r) => (filter === 'all' ? true : r.status === filter));
  const pendingCount = rows.filter((r) => r.status === 'pending').length;
  const approvedCount = rows.filter((r) => r.status === 'approved').length;

  const act = async (row: AdminPayoutRow, action: 'approve' | 'reject' | 'paid') => {
    setBusyId(row.id);
    setError(null);
    try {
      const ref = providerRefs[row.id]?.trim() || undefined;
      if (row.kind === 'organizer') {
        if (action === 'paid') await markOrganizerPayoutPaid(row.id, ref);
        else await reviewOrganizerPayout(row.id, action);
      } else if (action === 'paid') {
        await markPartnerWithdrawalPaid(row.id, ref);
      } else {
        await reviewPartnerWithdrawal(row.id, action);
      }
      if (action === 'paid') {
        setProviderRefs((prev) => {
          const next = { ...prev };
          delete next[row.id];
          return next;
        });
      }
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'action_failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Retraits"
        subtitle="Approuver, puis marquer payé — organisateurs et partenaires"
      />

      {error ? <p className="mb-4 text-sm text-rose-400">{error}</p> : null}

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            ['all', `Tous (${rows.length})`],
            ['pending', `À valider (${pendingCount})`],
            ['approved', `À payer (${approvedCount})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-lg px-3 py-1.5 text-xs ${
              filter === key
                ? 'bg-violet-600/30 text-violet-200'
                : 'bg-white/[0.04] text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <AdminPanel>
        {loading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
        ) : visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-600">
            {filter === 'approved'
              ? 'Aucun retrait approuvé en attente de paiement.'
              : filter === 'pending'
                ? 'Aucun retrait à valider.'
                : 'Aucun retrait en cours.'}
          </p>
        ) : (
          <ul className="space-y-3">
            {visible.map((row) => (
              <li
                key={row.id}
                className="rounded-xl border border-white/8 bg-white/[0.02] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-zinc-200">{row.displayName ?? row.id}</p>
                    <p className="text-xs text-zinc-500">{row.kind} · {row.requestedAt}</p>
                    <div className="mt-2 flex gap-2">
                      <AdminBadge tone="info">{row.kind}</AdminBadge>
                      <AdminBadge tone={row.status === 'approved' ? 'success' : 'warning'}>
                        {row.status === 'approved' ? 'approuvé · à payer' : row.status}
                      </AdminBadge>
                    </div>
                  </div>
                  <p className="text-lg font-semibold text-amber-300">
                    {formatFcfa(row.amountFcfa)}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-end gap-2">
                  {row.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void act(row, 'approve')}
                        className="rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs text-emerald-300"
                      >
                        Approuver
                      </button>
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void act(row, 'reject')}
                        className="rounded-lg bg-rose-600/20 px-3 py-1.5 text-xs text-rose-300"
                      >
                        Rejeter
                      </button>
                    </>
                  ) : null}
                  {row.status === 'approved' ? (
                    <>
                      <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-[10px] uppercase tracking-wide text-zinc-500">
                        Réf. prestataire (optionnel)
                        <input
                          type="text"
                          value={providerRefs[row.id] ?? ''}
                          onChange={(e) =>
                            setProviderRefs((prev) => ({ ...prev, [row.id]: e.target.value }))
                          }
                          placeholder="Ex. Wave / Orange Money…"
                          className="rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-xs normal-case tracking-normal text-zinc-200 outline-none focus:border-violet-500/40"
                        />
                      </label>
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => void act(row, 'paid')}
                        className="rounded-lg bg-violet-600/20 px-3 py-1.5 text-xs text-violet-300"
                      >
                        Marquer payé
                      </button>
                    </>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </AdminPanel>
    </div>
  );
}
