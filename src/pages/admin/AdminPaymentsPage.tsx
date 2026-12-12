import { useEffect, useState } from 'react';
import { statusFr } from '@/components/admin/adminAccessLabels';
import { Loader2 } from 'lucide-react';
import {
  AdminBadge,
  AdminKpiCard,
  AdminPageHeader,
  AdminPager,
  AdminPanel,
  AdminSearchInput,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { usePaytechCreditAdminDashboard } from '@/hooks/useInvoraCredits';
import { usePlatformAdminPayments } from '@/hooks/usePlatformAdmin';
import { formatFcfa } from '@/services/credit-purchase.service';

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data: paytechStats, isLoading: statsLoading } = usePaytechCreditAdminDashboard();
  const { data, isLoading } = usePlatformAdminPayments(
    status || undefined,
    search || undefined,
    page,
  );

  useEffect(() => {
    setPage(0);
  }, [status, search]);

  const statusTone = (s: string) => {
    if (s === 'completed') return 'success' as const;
    if (s === 'pending' || s === 'processing') return 'warning' as const;
    return 'danger' as const;
  };

  return (
    <div>
      <AdminPageHeader
        title="Gestion paiements"
        subtitle="Achats de crédits INVITER, tous moyens de paiement."
      />

      {!statsLoading && paytechStats ? (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <AdminKpiCard label="CA aujourd'hui" value={formatFcfa(paytechStats.revenueTodayFcfa)} accent="amber" />
          <AdminKpiCard label="CA ce mois" value={formatFcfa(paytechStats.revenueMonthFcfa)} accent="amber" />
          <AdminKpiCard label="Réussis (mois)" value={paytechStats.successfulMonth} accent="emerald" />
          <AdminKpiCard label="Échoués (mois)" value={paytechStats.failedMonth} accent="rose" />
        </div>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-3">
        <AdminSearchInput value={search} onChange={setSearch} placeholder="Référence, email…" />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
        >
          <option value="">Tous</option>
          <option value="completed">Réussies</option>
          <option value="failed">Échouées</option>
          <option value="pending">En attente</option>
          <option value="processing">En cours</option>
        </select>
      </div>

      <AdminPanel>
        {isLoading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
        ) : (
          <AdminTableWrap>
            <thead className="border-b border-white/8 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Montant</th>
                <th className="px-4 py-3">Crédits</th>
                <th className="px-4 py-3">Moyen</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((p) => (
                <tr key={p.id} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono text-xs text-violet-300">{p.reference}</td>
                  <td className="px-4 py-3 text-zinc-400">{p.userName ?? p.userEmail}</td>
                  <td className="px-4 py-3">{formatFcfa(p.amount)}</td>
                  <td className="px-4 py-3">{p.credits}</td>
                  <td className="px-4 py-3 text-zinc-500">{p.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <AdminBadge tone={statusTone(p.status)}>{statusFr(p.status)}</AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {formatAdminDate(p.paidAt ?? p.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTableWrap>
        )}
        <AdminPager page={page} total={data?.total ?? 0} onPageChange={setPage} />
      </AdminPanel>
    </div>
  );
}
