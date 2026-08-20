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

export default function AdminPayoutsShellPage() {
  const [rows, setRows] = useState<AdminPayoutRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const act = async (row: AdminPayoutRow, action: 'approve' | 'reject' | 'paid') => {
    setBusyId(row.id);
    setError(null);
    try {
      if (row.kind === 'organizer') {
        if (action === 'paid') await markOrganizerPayoutPaid(row.id);
        else await reviewOrganizerPayout(row.id, action);
      } else if (action === 'paid') {
        await markPartnerWithdrawalPaid(row.id);
      } else {
        await reviewPartnerWithdrawal(row.id, action);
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
        subtitle="Validation des demandes de retrait — organisateurs et partenaires"
      />

      {error ? <p className="mb-4 text-sm text-rose-400">{error}</p> : null}

      <AdminPanel>
        {loading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-600">Aucun retrait en attente.</p>
        ) : (
          <ul className="space-y-3">
            {rows.map((row) => (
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
                      <AdminBadge tone="warning">{row.status}</AdminBadge>
                    </div>
                  </div>
                  <p className="text-lg font-semibold text-amber-300">
                    {formatFcfa(row.amountFcfa)}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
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
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => void act(row, 'paid')}
                      className="rounded-lg bg-violet-600/20 px-3 py-1.5 text-xs text-violet-300"
                    >
                      Marquer payé
                    </button>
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
