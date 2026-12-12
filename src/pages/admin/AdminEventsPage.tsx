import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import {
  AdminBadge,
  AdminConfirmDialog,
  AdminPageHeader,
  AdminPager,
  AdminPanel,
  AdminSearchInput,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { usePlatformAdminEventDetail, usePlatformAdminEvents } from '@/hooks/usePlatformAdmin';
import { platformAdminSetEventAction } from '@/services/platform-admin.service';

type EventAction = 'suspend' | 'unsuspend' | 'archive' | 'delete';

export default function AdminEventsPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ action: EventAction; eventId: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = usePlatformAdminEvents(
    search || undefined,
    statusFilter || undefined,
    page,
  );
  const { data: detail } = usePlatformAdminEventDetail(selectedId);

  useEffect(() => {
    setPage(0);
  }, [search, statusFilter]);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ['platform-admin-events'] });
    if (selectedId) {
      await queryClient.invalidateQueries({ queryKey: ['platform-admin-event', selectedId] });
    }
  }

  async function handleConfirm() {
    if (!confirm) return;
    setBusy(true);
    try {
      await platformAdminSetEventAction(confirm.eventId, confirm.action);
      if (confirm.action === 'delete') setSelectedId(null);
      await refresh();
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Événements"
        subtitle="INVITER — publication, suspension, archivage. Les lieux vitrine sont dans Établissements."
      />
      <div className="flex flex-wrap items-center gap-3">
        <AdminSearchInput value={search} onChange={setSearch} placeholder="Nom ou slug…" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-zinc-200"
        >
          <option value="">Tous</option>
          <option value="published">Publié</option>
          <option value="draft">Brouillon</option>
          <option value="suspended">Suspendu</option>
          <option value="archived">Archivé</option>
        </select>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <AdminPanel className="lg:col-span-2">
          {isLoading ? (
            <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
          ) : (
            <AdminTableWrap>
              <thead className="border-b border-white/8 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Famille</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Invités</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody>
                {data?.rows.map((ev) => (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedId(ev.id)}
                    className={`cursor-pointer border-b border-white/5 hover:bg-white/[0.03] ${
                      selectedId === ev.id ? 'bg-violet-500/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-zinc-200">{ev.title}</td>
                    <td className="px-4 py-3 text-zinc-500">{ev.famille ?? ev.subCategory ?? '—'}</td>
                    <td className="px-4 py-3 text-zinc-500">{formatAdminDate(ev.startsAt)}</td>
                    <td className="px-4 py-3">{ev.guestsCount}</td>
                    <td className="px-4 py-3">
                      <AdminBadge tone={ev.adminSuspended ? 'danger' : 'info'}>
                        {ev.adminSuspended ? 'suspendu' : ev.status}
                      </AdminBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
          )}
          <AdminPager page={page} total={data?.total ?? 0} onPageChange={setPage} />
        </AdminPanel>

        <AdminPanel>
          {selectedId && detail ? (
            <div className="space-y-3 text-sm">
              <h3 className="font-medium text-white">{detail.title}</h3>
              <p className="text-zinc-500">
                Organisateur : {detail.organizer?.fullName} ({detail.organizer?.email})
              </p>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <dt className="text-zinc-600">Envoyées</dt>
                <dd>{detail.stats?.invitationsSent}</dd>
                <dt className="text-zinc-600">Réclamées</dt>
                <dd>{detail.stats?.invitationsClaimed}</dd>
              </dl>
              <div className="flex flex-wrap gap-2 pt-2">
                {detail.adminSuspended ? (
                  <button
                    type="button"
                    onClick={() => setConfirm({ action: 'unsuspend', eventId: selectedId })}
                    className="rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs text-emerald-300"
                  >
                    Réactiver
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirm({ action: 'suspend', eventId: selectedId })}
                    className="rounded-lg bg-amber-600/20 px-3 py-1.5 text-xs text-amber-300"
                  >
                    Suspendre
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirm({ action: 'archive', eventId: selectedId })}
                  className="rounded-lg bg-zinc-600/20 px-3 py-1.5 text-xs text-zinc-300"
                >
                  Archiver
                </button>
                <button
                  type="button"
                  onClick={() => setConfirm({ action: 'delete', eventId: selectedId })}
                  className="rounded-lg bg-rose-600/20 px-3 py-1.5 text-xs text-rose-300"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-600">Sélectionnez un événement</p>
          )}
        </AdminPanel>
      </div>

      <AdminConfirmDialog
        open={!!confirm}
        title="Confirmer l'action"
        message={`Action : ${confirm?.action}. Enregistrée dans les logs système.`}
        danger={confirm?.action === 'delete'}
        busy={busy}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void handleConfirm()}
      />
    </div>
  );
}
