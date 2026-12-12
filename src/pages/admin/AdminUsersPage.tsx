import { useEffect, useState } from 'react';
import { statusFr } from '@/components/admin/adminAccessLabels';
import { Link, useSearchParams } from 'react-router-dom';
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
import { usePlatformAdminUserDetail, usePlatformAdminUsers } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import {
  platformAdminDeleteUser,
  platformAdminSetUserStatus,
} from '@/services/platform-admin.service';
import {
  isProtectedAdminAccount,
  PROTECTED_ACCOUNT_MESSAGE,
} from '@/lib/admin-protected-accounts';

const PRESELECT_KEY = 'admin.users.preselect';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ type: 'suspend' | 'delete'; userId: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = usePlatformAdminUsers(
    search || undefined,
    statusFilter || undefined,
    page,
  );
  const { data: detail } = usePlatformAdminUserDetail(selectedId);

  useEffect(() => {
    setPage(0);
  }, [search, statusFilter]);

  useEffect(() => {
    const fromQuery = searchParams.get('user')?.trim() || '';
    const fromStorage =
      typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(PRESELECT_KEY)?.trim() || '' : '';
    const id = fromQuery || fromStorage;
    if (!id) return;
    setSelectedId(id);
    if (fromStorage) sessionStorage.removeItem(PRESELECT_KEY);
    if (fromQuery) {
      const next = new URLSearchParams(searchParams);
      next.delete('user');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ['platform-admin-users'] });
    if (selectedId) {
      await queryClient.invalidateQueries({ queryKey: ['platform-admin-user', selectedId] });
    }
  }

  async function handleConfirm() {
    if (!confirm) return;
    if (isProtectedAdminAccount({ userId: confirm.userId, email: detail?.email })) {
      setConfirm(null);
      return;
    }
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
                        {statusFr(u.accountStatus)}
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
            <div className="space-y-4">
              <h3 className="font-medium text-white">{detail.fullName ?? detail.email}</h3>
              {isProtectedAdminAccount({ email: detail.email, userId: detail.id }) ? (
                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  {PROTECTED_ACCOUNT_MESSAGE}
                </p>
              ) : null}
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
                {isProtectedAdminAccount({ email: detail.email, userId: detail.id }) ? null : (
                  <>
                <Link
                  to={`${ADMIN_ROUTES.credits}?user=${encodeURIComponent(selectedId)}`}
                  className="rounded-lg bg-violet-600/20 px-3 py-1.5 text-xs text-violet-300"
                >
                  Ajuster les crédits
                </Link>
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
                  </>
                )}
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
