import { useEffect, useState } from 'react';
import {
  ADMIN_PAGE_SIZE,
  AdminBadge,
  AdminPageHeader,
  AdminPager,
  AdminPanel,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import {
  financeService,
  type AdminRefundRow,
  type AdminTransactionFilters,
  type AdminTransactionRow,
  type OrganizerFinanceFilterOption,
} from '@/services/finance.service';
import { requestRefund } from '@/services/payment.service';

function fmt(n: number | null) {
  return n == null ? '—' : `${n.toLocaleString('fr-FR')} FCFA`;
}

export default function AdminTransactionsPage() {
  const [days, setDays] = useState(30);
  const [organizerId, setOrganizerId] = useState('');
  const [status, setStatus] = useState<'' | 'paid' | 'refunded'>('');
  const [page, setPage] = useState(0);
  const [organizers, setOrganizers] = useState<OrganizerFinanceFilterOption[]>([]);
  const [rows, setRows] = useState<AdminTransactionRow[]>([]);
  const [refunds, setRefunds] = useState<AdminRefundRow[]>([]);
  const [refundPage, setRefundPage] = useState(0);
  const [tab, setTab] = useState<'transactions' | 'refunds'>('transactions');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [paymentId, setPaymentId] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundBusy, setRefundBusy] = useState(false);
  const [refundMessage, setRefundMessage] = useState<string | null>(null);

  useEffect(() => {
    void financeService.adminOrganizerFilterOptions().then(setOrganizers).catch(() => setOrganizers([]));
  }, []);

  useEffect(() => {
    setPage(0);
  }, [days, organizerId, status]);

  useEffect(() => {
    setLoading(true);
    setError(false);
    if (tab === 'refunds') {
      financeService
        .adminRefunds(ADMIN_PAGE_SIZE, refundPage * ADMIN_PAGE_SIZE)
        .then(setRefunds)
        .catch(() => setError(true))
        .finally(() => setLoading(false));
      return;
    }
    const from = new Date(Date.now() - days * 86_400_000).toISOString();
    const filters: AdminTransactionFilters = {
      from,
      organizerId: organizerId || undefined,
      status: status || undefined,
    };
    financeService
      .adminTransactions(filters, ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE)
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [tab, days, organizerId, status, page, refundPage]);

  function prefillRefund(row: AdminTransactionRow) {
    if (!row.paymentId) {
      setRefundMessage('Aucun payments.id lié à cette transaction.');
      return;
    }
    setPaymentId(row.paymentId);
    setRefundAmount(String(row.grossFcfa));
    setRefundReason('');
    setRefundMessage(`Prérempli depuis ${row.referenceCode ?? row.transactionId.slice(0, 8)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleRefund(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseInt(refundAmount, 10);
    if (!paymentId.trim() || !amount || amount <= 0 || !refundReason.trim()) {
      setRefundMessage('UUID paiement, montant (>0) et motif obligatoires.');
      return;
    }
    if (!window.confirm(`Confirmer le remboursement de ${amount} FCFA via create_payment_refund ?`)) {
      return;
    }
    setRefundBusy(true);
    setRefundMessage(null);
    try {
      const result = await requestRefund({
        paymentId: paymentId.trim(),
        amountFcfa: amount,
        reason: refundReason.trim(),
        isPartial: false,
      });
      if (typeof result === 'object' && result && 'error' in result) {
        setRefundMessage(`Échec : ${result.error}`);
        return;
      }
      setRefundMessage(`Remboursement enregistré (id ${String(result)}).`);
      setPaymentId('');
      setRefundAmount('');
      setRefundReason('');
      setTab('refunds');
      setRefundPage(0);
    } catch {
      setRefundMessage('Échec du remboursement — vérifiez l’UUID payment et le statut paid.');
    } finally {
      setRefundBusy(false);
    }
  }

  const txTotalEstimate =
    page * ADMIN_PAGE_SIZE + rows.length + (rows.length === ADMIN_PAGE_SIZE ? ADMIN_PAGE_SIZE : 0);
  const refundTotalEstimate =
    refundPage * ADMIN_PAGE_SIZE +
    refunds.length +
    (refunds.length === ADMIN_PAGE_SIZE ? ADMIN_PAGE_SIZE : 0);

  return (
    <div>
      <AdminPageHeader
        title="Transactions"
        subtitle="Ventes billets/pass réelles — finance_settlements. Frais PayTech = — si NULL (jamais inventés)."
      />

      <AdminPanel className="mb-6">
        <h2 className="mb-3 text-sm font-medium text-zinc-300">Demander un remboursement</h2>
        <p className="mb-3 text-xs text-zinc-500">
          Préremplissez depuis une ligne payée, ou collez un UUID{' '}
          <code className="text-zinc-300">payments.id</code>.
        </p>
        <form onSubmit={(ev) => void handleRefund(ev)} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
            placeholder="UUID payment (payments.id)"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
          />
          <input
            type="number"
            className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
            placeholder="Montant FCFA"
            value={refundAmount}
            onChange={(e) => setRefundAmount(e.target.value)}
          />
          <input
            className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm sm:col-span-2"
            placeholder="Motif (obligatoire)"
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
          />
          <button
            type="submit"
            disabled={refundBusy}
            className="rounded-lg bg-rose-700 px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {refundBusy ? 'Envoi…' : 'Rembourser'}
          </button>
        </form>
        {refundMessage ? <p className="mt-3 text-sm text-violet-300">{refundMessage}</p> : null}
      </AdminPanel>

      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('transactions')}
          className={`px-3 py-1.5 rounded-full text-xs border ${tab === 'transactions' ? 'border-white/40 bg-white/10' : 'border-white/10 text-zinc-400'}`}
        >
          Transactions
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('refunds');
            setRefundPage(0);
          }}
          className={`px-3 py-1.5 rounded-full text-xs border ${tab === 'refunds' ? 'border-white/40 bg-white/10' : 'border-white/10 text-zinc-400'}`}
        >
          Remboursements
        </button>
      </div>

      {tab === 'transactions' && (
        <div className="mb-4 flex flex-wrap gap-3">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-full text-xs border ${days === d ? 'border-white/40 bg-white/10' : 'border-white/10 text-zinc-400'}`}
            >
              {d} j
            </button>
          ))}
          <select
            value={organizerId}
            onChange={(e) => setOrganizerId(e.target.value)}
            className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs"
          >
            <option value="">Tous organisateurs</option>
            {organizers.map((o) => (
              <option key={o.organizerId} value={o.organizerId}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as '' | 'paid' | 'refunded')}
            className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs"
          >
            <option value="">Tous statuts</option>
            <option value="paid">Payées</option>
            <option value="refunded">Remboursées</option>
          </select>
        </div>
      )}

      <AdminPanel>
        {loading && <p className="text-sm text-zinc-400">Chargement…</p>}
        {error && <p className="text-sm text-rose-400">Impossible de charger les données.</p>}

        {!loading && !error && tab === 'transactions' && rows.length === 0 && (
          <p className="text-sm text-zinc-400">Aucune transaction sur cette période.</p>
        )}
        {!loading && !error && tab === 'transactions' && rows.length > 0 && (
          <>
            <AdminTableWrap>
              <thead>
                <tr className="text-zinc-400 text-xs uppercase tracking-wide">
                  <th className="p-3">Référence</th>
                  <th className="p-3">Lieu</th>
                  <th className="p-3">Billet/Pass</th>
                  <th className="p-3">Montant</th>
                  <th className="p-3">Commission</th>
                  <th className="p-3">Frais PayTech</th>
                  <th className="p-3">Net lieu</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3">Date</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.settlementId} className="border-t border-white/8">
                    <td className="p-3 font-mono text-xs text-zinc-400">
                      {t.referenceCode?.slice(0, 10) ?? '—'}
                    </td>
                    <td className="p-3">
                      <p className="text-sm">{t.establishmentName ?? t.eventTitle}</p>
                      <p className="text-xs text-zinc-500">{t.buyerName ?? 'Visiteur'}</p>
                    </td>
                    <td className="p-3 text-sm">
                      {t.ticketTypeName ?? '—'} {t.quantity > 1 ? `×${t.quantity}` : ''}
                      <p className="text-[10px] uppercase tracking-wide text-zinc-500">{t.productKind}</p>
                    </td>
                    <td className="p-3 text-sm">{fmt(t.grossFcfa)}</td>
                    <td className="p-3 text-sm">{fmt(t.invoraCommissionFcfa)}</td>
                    <td className="p-3 text-sm">{fmt(t.paytechFeeFcfa)}</td>
                    <td className="p-3 text-sm">{fmt(t.venueAmountFcfa)}</td>
                    <td className="p-3">
                      <AdminBadge
                        tone={
                          t.paymentStatus === 'paid'
                            ? 'success'
                            : t.paymentStatus === 'refunded'
                              ? 'danger'
                              : 'neutral'
                        }
                      >
                        {t.paymentStatus}
                      </AdminBadge>
                    </td>
                    <td className="p-3 text-xs text-zinc-500">{formatAdminDate(t.frozenAt)}</td>
                    <td className="p-3">
                      {t.paymentStatus === 'paid' && t.paymentId ? (
                        <button
                          type="button"
                          onClick={() => prefillRefund(t)}
                          className="rounded-lg bg-rose-600/20 px-2 py-1 text-[11px] text-rose-300"
                        >
                          Rembourser
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
            <AdminPager page={page} total={txTotalEstimate} onPageChange={setPage} />
          </>
        )}

        {!loading && !error && tab === 'refunds' && refunds.length === 0 && (
          <p className="text-sm text-zinc-400">Aucun remboursement enregistré.</p>
        )}
        {!loading && !error && tab === 'refunds' && refunds.length > 0 && (
          <>
            <AdminTableWrap>
              <thead>
                <tr className="text-zinc-400 text-xs uppercase tracking-wide">
                  <th className="p-3">Lieu</th>
                  <th className="p-3">Montant</th>
                  <th className="p-3">Motif</th>
                  <th className="p-3">Statut</th>
                  <th className="p-3">Demandé par</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {refunds.map((r) => (
                  <tr key={r.refundId} className="border-t border-white/8">
                    <td className="p-3">
                      <p className="text-sm">{r.establishmentName ?? r.eventTitle}</p>
                    </td>
                    <td className="p-3 text-sm">
                      {fmt(r.amountFcfa)} {r.isPartial ? '(partiel)' : ''}
                    </td>
                    <td className="p-3 text-xs text-zinc-500">{r.reason ?? '—'}</td>
                    <td className="p-3">
                      <AdminBadge
                        tone={
                          r.status === 'completed' ? 'success' : r.status === 'failed' ? 'danger' : 'warning'
                        }
                      >
                        {r.status}
                      </AdminBadge>
                    </td>
                    <td className="p-3 text-xs text-zinc-500">{r.requestedByName ?? '—'}</td>
                    <td className="p-3 text-xs text-zinc-500">{formatAdminDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
            <AdminPager page={refundPage} total={refundTotalEstimate} onPageChange={setRefundPage} />
          </>
        )}
      </AdminPanel>
    </div>
  );
}
