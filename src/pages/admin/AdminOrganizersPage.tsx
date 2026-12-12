import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ADMIN_PAGE_SIZE,
  AdminBadge,
  AdminConfirmDialog,
  AdminEmpty,
  AdminError,
  AdminLoading,
  AdminPageHeader,
  AdminPager,
  AdminSearchInput,
  AdminTableWrap,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import {
  adminErrorMessage,
  listPlatformAdminOrganizers,
  platformAdminSetUserStatus,
  type AdminOrganizerRow,
} from '@/services/platform-admin.service';

const PRO_STATUS: Record<string, { label: string; tone: 'neutral' | 'success' | 'warning' | 'danger' | 'info' }> = {
  pending: { label: 'Dossier en attente', tone: 'warning' },
  approved: { label: 'Établissement validé', tone: 'success' },
  suspended: { label: 'Établissement suspendu', tone: 'danger' },
  rejected: { label: 'Dossier rejeté', tone: 'neutral' },
};

/** Comptes › Organisateurs : comptes qui publient des événements ou ont déposé un dossier. */
export default function AdminOrganizersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<AdminOrganizerRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(0);
    }, 300);
    return () => {
      clearTimeout(t);
    };
  }, [search]);

  const query = useQuery({
    queryKey: ['platform-admin', 'organizers', debounced, page],
    queryFn: () => listPlatformAdminOrganizers(debounced, ADMIN_PAGE_SIZE, page * ADMIN_PAGE_SIZE),
    placeholderData: (prev) => prev,
  });

  const suspended = target?.accountStatus === 'suspended';

  async function confirmToggle() {
    if (!target) return;
    setBusy(true);
    try {
      await platformAdminSetUserStatus(target.id, suspended ? 'active' : 'suspended');
      setNotice({
        ok: true,
        text: suspended ? `${target.fullName ?? 'Le compte'} est réactivé.` : `${target.fullName ?? 'Le compte'} est suspendu.`,
      });
      await qc.invalidateQueries({ queryKey: ['platform-admin'] });
    } catch (e) {
      setNotice({ ok: false, text: adminErrorMessage(e) });
    } finally {
      setBusy(false);
      setTarget(null);
    }
  }

  const rows = query.data?.rows ?? [];

  return (
    <div>
      <AdminPageHeader
        title="Organisateurs"
        subtitle="Comptes qui ont publié au moins un événement ou déposé un dossier établissement."
        actions={<AdminSearchInput value={search} onChange={setSearch} placeholder="Nom, e-mail, téléphone…" />}
      />

      {notice ? (
        <p
          className={`mb-4 rounded-xl px-4 py-3 text-sm ${
            notice.ok ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
          }`}
        >
          {notice.text}
        </p>
      ) : null}

      {query.isLoading ? (
        <AdminLoading label="Chargement des organisateurs…" />
      ) : query.error ? (
        <AdminError message={adminErrorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : rows.length === 0 ? (
        <AdminEmpty
          title={debounced ? 'Aucun organisateur ne correspond' : 'Aucun organisateur'}
          hint={debounced ? 'Essayez un autre nom, e-mail ou numéro.' : undefined}
        />
      ) : (
        <>
          <AdminTableWrap>
            <thead className="border-b border-[var(--admin-border)] text-xs uppercase tracking-wide text-[var(--admin-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Organisateur</th>
                <th className="px-4 py-3 font-medium">Établissement</th>
                <th className="px-4 py-3 text-right font-medium">Événements</th>
                <th className="px-4 py-3 font-medium">Dernier événement</th>
                <th className="px-4 py-3 font-medium">Compte</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--admin-border)]">
              {rows.map((r) => {
                const pro = r.proStatus ? PRO_STATUS[r.proStatus] : null;
                const isSuspended = r.accountStatus === 'suspended';
                return (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--admin-fg)]">{r.fullName || 'Sans nom'}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{r.email || r.phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[var(--admin-fg)]">{r.establishmentName || '—'}</p>
                      {pro ? <AdminBadge tone={pro.tone}>{pro.label}</AdminBadge> : null}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span className="text-[var(--admin-fg)]">{r.activeEventsCount}</span>
                      <span className="text-[var(--admin-muted)]"> actifs / {r.eventsCount}</span>
                    </td>
                    <td className="px-4 py-3 text-[var(--admin-muted)]">{formatAdminDate(r.lastEventAt)}</td>
                    <td className="px-4 py-3">
                      <AdminBadge tone={isSuspended ? 'danger' : 'success'}>
                        {isSuspended ? 'Suspendu' : 'Actif'}
                      </AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setTarget(r);
                        }}
                        className={isSuspended ? 'admin-btn-success px-3 py-1.5 text-xs' : 'admin-btn-danger px-3 py-1.5 text-xs'}
                      >
                        {isSuspended ? 'Réactiver' : 'Suspendre'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTableWrap>
          <AdminPager page={page} total={query.data?.total ?? 0} onPageChange={setPage} />
        </>
      )}

      <AdminConfirmDialog
        open={!!target}
        title={suspended ? 'Réactiver ce compte ?' : 'Suspendre ce compte ?'}
        message={
          suspended
            ? `${target.fullName ?? 'Cet organisateur'} pourra de nouveau se connecter et publier.`
            : `${target?.fullName ?? 'Cet organisateur'} ne pourra plus se connecter ni publier tant que le compte reste suspendu.`
        }
        confirmLabel={suspended ? 'Réactiver' : 'Suspendre'}
        danger={!suspended}
        busy={busy}
        onConfirm={() => void confirmToggle()}
        onCancel={() => {
          setTarget(null);
        }}
      />
    </div>
  );
}
