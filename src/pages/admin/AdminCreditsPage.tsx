import { useEffect, useState } from 'react';
import { statusFr } from '@/components/admin/adminAccessLabels';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import {
  AdminPageHeader,
  AdminPager,
  AdminPanel,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { usePlatformAdminCreditLedger, usePlatformAdminUserDetail } from '@/hooks/usePlatformAdmin';
import { platformAdminAdjustCredits } from '@/services/platform-admin.service';
import { isProtectedAdminAccount, PROTECTED_ACCOUNT_MESSAGE } from '@/lib/admin-protected-accounts';

export default function AdminCreditsPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [userId, setUserId] = useState('');
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const fromQuery = searchParams.get('user')?.trim();
    if (fromQuery) setUserId(fromQuery);
  }, [searchParams]);

  useEffect(() => {
    setPage(0);
  }, [userId]);

  const { data, isLoading } = usePlatformAdminCreditLedger(userId || undefined, page);
  const uuidOk = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    userId.trim(),
  );
  const { data: userDetail } = usePlatformAdminUserDetail(uuidOk ? userId.trim() : null);
  const protectedEmail = userDetail?.email ?? data?.rows[0]?.userEmail ?? null;
  const isProtected = isProtectedAdminAccount({
    userId: userId.trim(),
    email: protectedEmail,
  });

  async function handleAdjust(sign: 1 | -1) {
    const amount = parseInt(delta, 10);
    if (!userId.trim() || !amount || !reason.trim()) {
      setMessage('Utilisateur, montant et motif requis.');
      return;
    }
    if (isProtected) {
      setMessage(PROTECTED_ACCOUNT_MESSAGE);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const result = await platformAdminAdjustCredits(userId.trim(), amount * sign, reason.trim());
      setMessage(`Solde après opération : ${(result as { balanceAfter: number }).balanceAfter}`);
      setDelta('');
      setReason('');
      await queryClient.invalidateQueries({ queryKey: ['platform-admin-credits'] });
    } catch {
      setMessage('Échec de l\'ajustement — vérifiez l\'ID utilisateur et le solde.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Gestion crédits"
        subtitle="Ajout, retrait, correction — journal obligatoire"
      />

      <AdminPanel className="mb-6">
        <h2 className="mb-4 text-sm font-medium text-zinc-300">Ajustement manuel</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            placeholder="UUID utilisateur"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Nombre de crédits"
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
          />
          <input
            placeholder="Motif (obligatoire)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm sm:col-span-2"
          />
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={busy || isProtected}
            onClick={() => void handleAdjust(1)}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Ajouter
          </button>
          <button
            type="button"
            disabled={busy || isProtected}
            onClick={() => void handleAdjust(-1)}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Retirer
          </button>
        </div>
        {isProtected ? (
          <p className="mt-3 text-sm text-amber-200">{PROTECTED_ACCOUNT_MESSAGE}</p>
        ) : null}
        {message ? <p className="mt-3 text-sm text-violet-300">{message}</p> : null}
      </AdminPanel>

      <AdminPanel>
        <h2 className="mb-4 text-sm font-medium text-zinc-300">Historique complet</h2>
        {isLoading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
        ) : (
          <AdminTableWrap>
            <thead className="border-b border-white/8 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Crédits</th>
                <th className="px-4 py-3">Motif</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="px-4 py-3">
                    <p className="text-zinc-200">{row.userName ?? row.userEmail}</p>
                    <p className="text-xs text-zinc-600">{statusFr(row.txType)}</p>
                  </td>
                  <td
                    className={`px-4 py-3 font-medium ${
                      row.credits > 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {row.credits > 0 ? '+' : ''}
                    {row.credits} → {row.balanceAfter}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{row.motif ?? '—'}</td>
                  <td className="px-4 py-3 text-zinc-500">{formatAdminDate(row.createdAt)}</td>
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
