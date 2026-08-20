import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import {
  AdminBadge,
  AdminConfirmDialog,
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { usePlatformAdminUserDetail, usePlatformAdminUsers } from '@/hooks/usePlatformAdmin';
import {
  platformAdminDeleteUser,
  platformAdminSetUserStatus,
} from '@/services/platform-admin.service';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ type: 'suspend' | 'delete'; userId: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = usePlatformAdminUsers(search || undefined, statusFilter || undefined);
  const { data: detail } = usePlatformAdminUserDetail(selectedId);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ['platform-admin-users'] });
    if (selectedId) {
      await queryClient.invalidateQueries({ queryKey: ['platform-admin-user', selectedId] });
    }
  }

  async function handleConfirm() {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.type === 'suspend') {
        await platformAdminSetUserStatus(confirm.userId, 'suspended');
      } else {
        await platformAdminDeleteUser(confirm.userId);
        setSelectedId(null);
      }
      await refresh();
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  }

  async function reactivate(userId: string) {
    setBusy(true);
    try {
      await platformAdminSetUserStatus(userId, 'active');
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <AdminPageHeader title="Gestion utilisateurs" subtitle="Recherche, profils, suspension et crédits" />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <AdminSearchInput value={search} onChange={setSearch} placeholder="Nom, email, téléphone…" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-zinc-200"
        >
          <option value="">Tous statuts</option>
          <option value="active">Actif</option>
          <option value="suspended">Suspendu</option>
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <AdminPanel className="lg:col-span-2">
          {isLoading ? (
            <Loader2 className="mx-auto size-6 animate-spin text-violet-400" />
          ) : (
            <AdminTableWrap>
              <thead className="border-b border-white/8 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Nom</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Tél.</th>
                  <th className="px-4 py-3">Inscription</th>
                  <th className="px-4 py-3">Statut</th>
                </tr>
              </thead>
              <tbody>
                {data?.rows.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => setSelectedId(u.id)}
                    className={`cursor-pointer border-b border-white/5 transition hover:bg-white/[0.03] ${
                      selectedId === u.id ? 'bg-violet-500/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3 text-zinc-200">{u.fullName ?? '—'}</td>
                    <td className="px-4 py-3 text-zinc-400">{u.email}</td>
                    <td className="px-4 py-3 text-zinc-500">{u.phone ?? '—'}</td>
                    <td className="px-4 py-3 text-zinc-500">{formatAdminDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <AdminBadge
                        tone={
                          u.accountStatus === 'active'
                            ? 'success'
                            : u.accountStatus === 'suspended'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {u.accountStatus}
                      </AdminBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTableWrap>
          )}
          <p className="mt-3 text-xs text-zinc-600">{data?.total ?? 0} utilisateur(s)</p>
        </AdminPanel>

        <AdminPanel>
          {selectedId && detail ? (
            <div className="space-y-4">
              <h3 className="font-medium text-white">{detail.fullName ?? detail.email}</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-zinc-500">Crédits</dt>
                  <dd className="text-amber-300">{detail.creditBalance}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-500">Événements</dt>
                  <dd>{detail.events?.length ?? 0}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-2 pt-2">
                {detail.accountStatus === 'suspended' ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void reactivate(selectedId)}
                    className="rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs text-emerald-300"
                  >
                    Réactiver
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirm({ type: 'suspend', userId: selectedId })}
                    className="rounded-lg bg-amber-600/20 px-3 py-1.5 text-xs text-amber-300"
                  >
                    Suspendre
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirm({ type: 'delete', userId: selectedId })}
                  className="rounded-lg bg-rose-600/20 px-3 py-1.5 text-xs text-rose-300"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-600">Sélectionnez un utilisateur</p>
          )}
        </AdminPanel>
      </div>

      <AdminConfirmDialog
        open={!!confirm}
        title={confirm?.type === 'delete' ? 'Supprimer le compte ?' : 'Suspendre le compte ?'}
        message="Cette action est enregistrée dans le journal d'audit. Confirmez pour continuer."
        danger={confirm?.type === 'delete'}
        busy={busy}
        confirmLabel={confirm?.type === 'delete' ? 'Supprimer' : 'Suspendre'}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void handleConfirm()}
      />
    </div>
  );
}
