import { Link } from 'react-router-dom';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import {
  AdminCountRows,
  AdminError,
  AdminKpiCard,
  AdminLoading,
  AdminPageHeader,
  AdminPanel,
} from '@/components/admin/AdminUi';
import { useAdminConsoleCounters, usePlatformAdminDashboard } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import { adminErrorMessage } from '@/services/platform-admin.service';

const fmt = (n: number | undefined) => (n == null ? '—' : n.toLocaleString('fr-FR'));

interface TodoCard {
  label: string;
  value: number;
  hint: string;
  to: string;
  urgent?: boolean;
}

/** Pilotage › À traiter : files d'attente réelles + état de la plateforme. */
export default function AdminOverviewPage() {
  const counters = useAdminConsoleCounters();
  const dashboard = usePlatformAdminDashboard();
  const c = counters.data;
  const d = dashboard.data;

  const todo: TodoCard[] = c
    ? [
        {
          label: 'Dossiers établissements',
          value: c.professionals.pending,
          hint: 'en attente de validation',
          to: ADMIN_ROUTES.professionalApplications,
        },
        {
          label: 'Retraits à traiter',
          value: c.payouts.todo,
          hint: 'organisateurs et partenaires',
          to: ADMIN_ROUTES.payouts,
        },
        {
          label: 'Réclamations ouvertes',
          value: c.support.open,
          hint: c.support.urgent ? `dont ${fmt(c.support.urgent)} urgente(s)` : 'sans réponse',
          to: ADMIN_ROUTES.support,
          urgent: c.support.urgent > 0,
        },
        {
          label: 'Paiements en anomalie',
          value: c.payments.anomalies,
          hint: `${fmt(c.payments.pending)} en attente`,
          to: ADMIN_ROUTES.payments,
          urgent: c.payments.anomalies > 0,
        },
        {
          label: 'Candidatures partenaires',
          value: c.referral.applicationsPending,
          hint: 'programme de parrainage',
          to: ADMIN_ROUTES.referralApplications,
        },
        {
          label: 'Événements suspendus',
          value: c.events.suspended,
          hint: 'masqués du public',
          to: ADMIN_ROUTES.events,
        },
      ]
    : [];

  const pending = todo.reduce((sum, t) => sum + t.value, 0);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="À traiter"
        subtitle="Chaque carte ouvre la file correspondante. Les chiffres se mettent à jour toutes les minutes."
        actions={
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => {
              void counters.refetch();
              void dashboard.refetch();
            }}
          >
            <RefreshCw className={`size-4 ${counters.isFetching ? 'animate-spin' : ''}`} />
            Actualiser
          </button>
        }
      />

      {counters.isLoading ? (
        <AdminLoading label="Chargement des files d’attente…" />
      ) : counters.error ? (
        <AdminError message={adminErrorMessage(counters.error)} onRetry={() => void counters.refetch()} />
      ) : (
        <>
          {pending === 0 ? (
            <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3 text-sm text-emerald-300">
              Rien en attente : toutes les files sont vides.
            </p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {todo.map((t) => (
              <Link
                key={t.label}
                to={t.to}
                className={`admin-card group flex items-start justify-between gap-4 p-5 transition hover:border-[var(--admin-border-strong)] ${
                  t.value > 0 ? (t.urgent ? 'border-rose-500/40' : 'border-[var(--admin-gold)]/40') : ''
                }`}
              >
                <div>
                  <p
                    className={`text-3xl font-semibold tabular-nums ${
                      t.value > 0
                        ? t.urgent
                          ? 'text-rose-400'
                          : 'text-[var(--admin-gold)]'
                        : 'text-[var(--admin-muted)]'
                    }`}
                  >
                    {fmt(t.value)}
                  </p>
                  <p className="mt-2 text-sm font-medium text-[var(--admin-fg)]">{t.label}</p>
                  <p className="mt-0.5 text-xs text-[var(--admin-muted)]">{t.hint}</p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-[var(--admin-muted)] transition group-hover:text-[var(--admin-fg)]" />
              </Link>
            ))}
          </div>
        </>
      )}

      <section>
        <h2 className="admin-eyebrow mb-3">Plateforme</h2>
        {dashboard.isLoading ? (
          <AdminLoading />
        ) : dashboard.error ? (
          <AdminError message={adminErrorMessage(dashboard.error)} onRetry={() => void dashboard.refetch()} />
        ) : d ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AdminKpiCard label="Utilisateurs" value={fmt(d.usersTotal)} />
            <AdminKpiCard label="Organisateurs" value={fmt(c?.organizers)} />
            <AdminKpiCard label="Événements actifs" value={fmt(d.eventsActive)} accent="emerald" />
            <AdminKpiCard label="Invitations distribuées" value={fmt(d.invitationsDistributed)} />
            <AdminKpiCard label="Crédits vendus" value={fmt(d.creditsSold)} accent="gold" />
            <AdminKpiCard label="Crédits consommés" value={fmt(d.creditsConsumed)} />
            <AdminKpiCard label="Crédits en portefeuilles" value={fmt(d.creditsInWallets)} />
            <AdminKpiCard label="SMS envoyés" value={fmt(d.smsSent)} />
          </div>
        ) : null}
      </section>

      {c ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <AdminPanel>
            <h3 className="admin-eyebrow mb-4">Comptes</h3>
            <AdminCountRows
              rows={[
                { label: 'Actifs', value: c.users.active, tone: 'success' },
                { label: 'Suspendus', value: c.users.suspended, tone: 'danger' },
              ]}
            />
          </AdminPanel>
          <AdminPanel>
            <h3 className="admin-eyebrow mb-4">Événements</h3>
            <AdminCountRows
              rows={[
                { label: 'Actifs', value: c.events.active, tone: 'success' },
                { label: 'Brouillons', value: c.events.draft },
                { label: 'Terminés', value: c.events.ended, tone: 'info' },
                { label: 'Suspendus', value: c.events.suspended, tone: 'danger' },
              ]}
            />
          </AdminPanel>
          <AdminPanel>
            <h3 className="admin-eyebrow mb-4">Établissements</h3>
            <AdminCountRows
              rows={[
                { label: 'Validés', value: c.professionals.approved, tone: 'success' },
                { label: 'En attente', value: c.professionals.pending, tone: 'warning' },
                { label: 'Suspendus', value: c.professionals.suspended, tone: 'danger' },
                { label: 'Rejetés', value: c.professionals.rejected },
              ]}
            />
          </AdminPanel>
        </div>
      ) : null}
    </div>
  );
}
