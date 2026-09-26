import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  AdminPageHeader,
  AdminPager,
  AdminPanel,
  AdminSearchInput,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { usePlatformAdminAuditLogs } from '@/hooks/usePlatformAdmin';

export default function AdminLogsPage() {
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading } = usePlatformAdminAuditLogs(actionFilter || undefined, page);

  useEffect(() => {
    setPage(0);
  }, [actionFilter]);

  return (
    <div>
      <AdminPageHeader
        title="Journal d'audit"
        subtitle="Connexions, modifications, paiements et actions sensibles"
      />

      <div className="mb-4">
        <AdminSearchInput
          value={actionFilter}
          onChange={setActionFilter}
          placeholder="Filtrer par action (ex. admin.login, credits)…"
        />
      </div>

      <AdminPanel>
        {isLoading ? (
          <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
        ) : (
          <AdminTableWrap>
            <thead className="border-b border-white/8 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Entité</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((log) => {
                const meta = log.metadata ?? {};
                const details = Object.entries(meta).filter(([, v]) => v != null && v !== '');
                return (
                  <tr key={log.id} className="border-b border-white/5 align-top">
                    <td className="px-4 py-3 font-mono text-xs text-violet-300">{log.action}</td>
                    <td className="px-4 py-3 text-zinc-400">
                      {log.actorName ?? log.actorEmail ?? 'Système'}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600">
                      {log.entityType}
                      {log.entityId ? ` · ${log.entityId.slice(0, 8)}…` : ''}
                      {details.length > 0 && (
                        <ul className="mt-1 space-y-0.5">
                          {details.map(([k, v]) => (
                            <li key={k} className="text-[10px] text-zinc-500">
                              {k}: <span className="text-zinc-400">{String(v)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">{formatAdminDate(log.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTableWrap>
        )}
        <AdminPager page={page} total={data?.total ?? 0} onPageChange={setPage} />
      </AdminPanel>
    </div>
  );
}
