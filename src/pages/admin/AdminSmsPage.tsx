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
import { usePlatformAdminSms } from '@/hooks/usePlatformAdmin';

export default function AdminSmsPage() {
  const [kind, setKind] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading } = usePlatformAdminSms(kind || undefined, search || undefined, page);

  useEffect(() => {
    setPage(0);
  }, [kind, search]);

  return (
    <div>
      <AdminPageHeader title="Gestion SMS" subtitle="Historique, OTP et erreurs d'envoi" />

      {data?.summary ? (
        <div className="mb-6 grid grid-cols-3 gap-3">
          <AdminKpiCard label="SMS envoyés" value={data.summary.sent} accent="emerald" />
          <AdminKpiCard label="SMS OTP" value={data.summary.otp} accent="violet" />
          <AdminKpiCard label="SMS échoués" value={data.summary.failed} accent="rose" />
        </div>
      ) : null}

      <div className="mb-4 flex flex-wrap gap-3">
        <AdminSearchInput value={search} onChange={setSearch} placeholder="Téléphone, contenu…" />
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
        >
          <option value="">Tous</option>
          <option value="sent">Envoyés</option>
          <option value="otp">OTP</option>
          <option value="failed">Échoués</option>
        </select>
      </div>

      <AdminPanel>
        {isLoading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
        ) : (
          <AdminTableWrap>
            <thead className="border-b border-white/8 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Téléphone</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Aperçu</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((row) => (
                <tr key={row.id} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono text-sm">{row.phone ?? '—'}</td>
                  <td className="px-4 py-3 text-zinc-500">{statusFr(row.kind)}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-zinc-400">{row.preview}</td>
                  <td className="px-4 py-3">
                    <AdminBadge tone={row.status === 'failed' ? 'danger' : 'success'}>
                      {statusFr(row.status)}
                    </AdminBadge>
                    {row.error ? (
                      <p className="mt-1 text-xs text-rose-400">{row.error}</p>
                    ) : null}
                  </td>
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
