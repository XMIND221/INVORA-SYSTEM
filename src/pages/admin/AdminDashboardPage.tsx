import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminKpiCard, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi';
import { usePlatformAdminDashboard } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import { financeService, type AdminFinanceOverview } from '@/services/finance.service';
import { professionalService, type AdminProfessionalOverview } from '@/services/professional.service';

function MiniBarChart({
  data,
  color,
}: {
  data: { day: string; count: number }[];
  color: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex h-24 items-end gap-1">
      {data.length === 0 ? (
        <p className="text-xs text-[var(--admin-muted)]">Aucune donnée (30 j)</p>
      ) : (
        data.map((d) => (
          <div
            key={d.day}
            title={`${d.day}: ${d.count}`}
            className="flex-1 rounded-t transition-all hover:opacity-80"
            style={{
              height: `${Math.max(8, (d.count / max) * 100)}%`,
              backgroundColor: color,
              opacity: 0.75,
            }}
          />
        ))
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = usePlatformAdminDashboard();
  const [proOverview, setProOverview] = useState<AdminProfessionalOverview | null | undefined>(
    undefined,
  );
  const [financeOverview, setFinanceOverview] = useState<AdminFinanceOverview | null | undefined>(
    undefined,
  );
  const [proError, setProError] = useState<string | null>(null);
  const [financeError, setFinanceError] = useState<string | null>(null);

  useEffect(() => {
    void professionalService
      .adminOverview()
      .then((v) => {
        setProOverview(v);
        setProError(null);
      })
      .catch(() => {
        setProOverview(null);
        setProError('Métriques professionnels indisponibles.');
      });
    void financeService
      .adminOverview({ from: new Date(Date.now() - 30 * 86_400_000).toISOString() })
      .then((v) => {
        setFinanceOverview(v);
        setFinanceError(null);
      })
      .catch(() => {
        setFinanceOverview(null);
        setFinanceError('Métriques financières indisponibles.');
      });
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-8 animate-spin text-[var(--admin-muted)]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-16 text-center">
        <p className="admin-eyebrow mb-2">Erreur</p>
        <h1 className="admin-title text-2xl">Tableau de bord indisponible</h1>
        <p className="mt-2 text-sm text-[var(--admin-muted)]">
          Impossible de charger get_platform_admin_dashboard.
        </p>
        <button type="button" className="admin-btn-primary mt-6" onClick={() => void refetch()}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Vue d'ensemble"
        title="Dashboard"
        subtitle="Métriques réelles plateforme — uniquement des compteurs fournis par les RPC admin."
      />

      {(proOverview?.professionalsPending ?? 0) > 0 ? (
        <Link
          to={ADMIN_ROUTES.professionalApplications}
          className="admin-card mb-6 flex items-center justify-between p-4 transition hover:border-[var(--admin-border-strong)]"
        >
          <div>
            <p className="admin-eyebrow mb-1">Action requise</p>
            <p className="font-serif text-lg italic">
              {proOverview!.professionalsPending} candidature
              {proOverview!.professionalsPending > 1 ? 's' : ''} en attente
            </p>
          </div>
          <span className="admin-btn-primary">Examiner</span>
        </Link>
      ) : null}

      <p className="admin-eyebrow mb-3">Plateforme</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <AdminKpiCard label="Utilisateurs" value={data.usersTotal} accent="gold" />
        <AdminKpiCard label="Événements" value={data.eventsTotal} />
        <AdminKpiCard label="Événements actifs" value={data.eventsActive} accent="emerald" />
        <AdminKpiCard label="Événements terminés" value={data.eventsEnded} />
        <AdminKpiCard label="Invitations distribuées" value={data.invitationsDistributed} />
        <AdminKpiCard label="Crédits vendus" value={data.creditsSold} accent="amber" />
        <AdminKpiCard label="Crédits consommés" value={data.creditsConsumed} />
        <AdminKpiCard label="Paiements réussis" value={data.paymentsSuccess} accent="emerald" />
        <AdminKpiCard label="Paiements échoués" value={data.paymentsFailed} accent="rose" />
        <AdminKpiCard label="SMS envoyés" value={data.smsSent} />
      </div>

      <p className="admin-eyebrow mt-10 mb-3">Professionnels & établissements</p>
      {proOverview === undefined ? (
        <p className="text-sm text-[var(--admin-muted)]">Chargement…</p>
      ) : proError || !proOverview ? (
        <p className="text-sm text-rose-300">{proError ?? 'Données indisponibles.'}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Link to={ADMIN_ROUTES.professionalApplications}>
            <AdminKpiCard
              label="Demandes en attente"
              value={proOverview.professionalsPending}
              accent="amber"
            />
          </Link>
          <AdminKpiCard
            label="Professionnels actifs"
            value={proOverview.professionalsApproved}
            accent="emerald"
          />
          <AdminKpiCard
            label="Suspendus"
            value={proOverview.professionalsSuspended}
            accent="rose"
          />
          <AdminKpiCard label="Rejetés" value={proOverview.professionalsRejected} />
          <Link to={ADMIN_ROUTES.venues}>
            <AdminKpiCard
              label="Établissements publiés"
              value={proOverview.venuesPublished}
              accent="emerald"
            />
          </Link>
          <AdminKpiCard label="Établissements non publiés" value={proOverview.venuesUnpublished} />
        </div>
      )}

      <p className="admin-eyebrow mt-10 mb-3">Ventes & finances (30 j)</p>
      {financeOverview === undefined ? (
        <p className="text-sm text-[var(--admin-muted)]">Chargement…</p>
      ) : financeError || !financeOverview ? (
        <p className="text-sm text-rose-300">{financeError ?? 'Données indisponibles.'}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <AdminKpiCard label="Ventes (volume)" value={financeOverview.volume} accent="gold" />
            <AdminKpiCard
              label="Chiffre d'affaires"
              value={`${financeOverview.grossFcfa.toLocaleString('fr-FR')} FCFA`}
              accent="amber"
            />
            <AdminKpiCard
              label="Commissions INVORA"
              value={`${financeOverview.commissionFcfa.toLocaleString('fr-FR')} FCFA`}
              accent="emerald"
            />
            <AdminKpiCard
              label="Frais PayTech connus"
              value={`${financeOverview.paytechFeeFcfa.toLocaleString('fr-FR')} FCFA`}
            />
            <AdminKpiCard label="En attente" value={financeOverview.pendingCount} accent="amber" />
            <AdminKpiCard label="Échouées" value={financeOverview.failedCount} accent="rose" />
          </div>
          <Link
            to={ADMIN_ROUTES.financeOverview}
            className="mt-3 inline-block text-xs text-[var(--admin-muted)] underline underline-offset-2"
          >
            Voir le détail financier →
          </Link>
        </>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Inscriptions (30 j)</p>
          <MiniBarChart data={data.charts.users} color="#c4a574" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Événements créés (30 j)</p>
          <MiniBarChart data={data.charts.events} color="#fafafa" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Paiements réussis (30 j)</p>
          <MiniBarChart data={data.charts.payments} color="#34d399" />
        </AdminPanel>
      </div>
    </div>
  );
}
