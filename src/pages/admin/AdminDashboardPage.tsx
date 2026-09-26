import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AdminBarChart,
  AdminMoneyChart,
  AdminSplitChart,
  fillDailyCounts,
  fillDailyMoney,
} from '@/components/admin/AdminCharts';
import { AdminKpiCard, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi';
import { usePlatformAdminDashboard } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import { OFFICIAL_SCANNER_SEATS } from '@/lib/invora-official-tariff';
import { formatFcfa } from '@/services/credit-purchase.service';
import { financeService, fetchPendingPayoutsAdmin, type AdminFinanceOverview } from '@/services/finance.service';
import { professionalService, type AdminProfessionalOverview } from '@/services/professional.service';
import { referralAdminService, type ReferralAdminOverview } from '@/services/referral.service';

function fmtMoney(n: number | undefined) {
  if (n == null || Number.isNaN(n)) return '—';
  return formatFcfa(n);
}

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = usePlatformAdminDashboard();
  const [proOverview, setProOverview] = useState<AdminProfessionalOverview | null | undefined>(
    undefined,
  );
  const [financeOverview, setFinanceOverview] = useState<AdminFinanceOverview | null | undefined>(
    undefined,
  );
  const [referral, setReferral] = useState<ReferralAdminOverview | null | undefined>(undefined);
  const [proError, setProError] = useState<string | null>(null);
  const [financeError, setFinanceError] = useState<string | null>(null);
  const [payoutsToProcess, setPayoutsToProcess] = useState(0);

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
    void referralAdminService
      .overview()
      .then(setReferral)
      .catch(() => setReferral(null));
    void fetchPendingPayoutsAdmin()
      .then((rows) => {
        setPayoutsToProcess(
          rows.filter((r) => r.status === 'pending' || r.status === 'approved').length,
        );
      })
      .catch(() => setPayoutsToProcess(0));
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

  const usersChart = fillDailyCounts(data.charts.users);
  const eventsChart = fillDailyCounts(data.charts.events);
  const paymentsChart = fillDailyCounts(data.charts.payments);
  const creditsChart = fillDailyCounts(data.charts.credits);
  const revenueChart = fillDailyMoney(
    (data.charts.revenue ?? financeOverview?.series)?.map((r) => ({
      day: r.day,
      grossFcfa: 'grossFcfa' in r ? Number(r.grossFcfa ?? 0) : 0,
      commissionFcfa: 'commissionFcfa' in r ? Number(r.commissionFcfa ?? 0) : 0,
    })),
  );

  const pendingPros = proOverview?.professionalsPending ?? 0;
  const pendingReferral = referral?.pendingApplications ?? 0;
  const openReferralWd = referral?.withdrawalsOpen ?? 0;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Vue d'ensemble"
        title="Dashboard"
        subtitle="Même offre que l’app officielle — INVITER, établissements, scanner, parrainage. Compteurs RPC uniquement."
      />

      <div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <Link
          to={ADMIN_ROUTES.professionalApplications}
          className="admin-card flex items-center justify-between p-3 transition hover:border-[var(--admin-border-strong)]"
        >
          <span className="text-sm text-[var(--admin-muted)]">Dossiers pro</span>
          <span className="font-medium text-white">{pendingPros} attente</span>
        </Link>
        <Link
          to={ADMIN_ROUTES.referralApplications}
          className="admin-card flex items-center justify-between p-3 transition hover:border-[var(--admin-border-strong)]"
        >
          <span className="text-sm text-[var(--admin-muted)]">Parrainage</span>
          <span className="font-medium text-white">{pendingReferral} dossier{pendingReferral > 1 ? 's' : ''}</span>
        </Link>
        <Link
          to={ADMIN_ROUTES.payouts}
          className="admin-card flex items-center justify-between p-3 transition hover:border-[var(--admin-border-strong)]"
        >
          <span className="text-sm text-[var(--admin-muted)]">Retraits</span>
          <span className="font-medium text-white">{payoutsToProcess + openReferralWd} à traiter</span>
        </Link>
        <Link
          to={ADMIN_ROUTES.payments}
          className="admin-card flex items-center justify-between p-3 transition hover:border-[var(--admin-border-strong)]"
        >
          <span className="text-sm text-[var(--admin-muted)]">Paiements</span>
          <span className="font-medium text-white">
            {data.paymentsFailed} échec{data.paymentsFailed > 1 ? 's' : ''}
          </span>
        </Link>
        <Link
          to={ADMIN_ROUTES.settings}
          className="admin-card flex items-center justify-between p-3 transition hover:border-[var(--admin-border-strong)]"
        >
          <span className="text-sm text-[var(--admin-muted)]">Tarifs</span>
          <span className="font-medium text-white">Grille officielle</span>
        </Link>
      </div>

      {pendingPros > 0 ? (
        <Link
          to={ADMIN_ROUTES.professionalApplications}
          className="admin-card mb-4 flex items-center justify-between p-4 transition hover:border-[var(--admin-border-strong)]"
        >
          <div>
            <p className="admin-eyebrow mb-1">Action requise</p>
            <p className="font-serif text-lg italic">
              {pendingPros} candidature{pendingPros > 1 ? 's' : ''} professionnelle
              {pendingPros > 1 ? 's' : ''} en attente
            </p>
          </div>
          <span className="admin-btn-primary">Examiner</span>
        </Link>
      ) : null}

      {payoutsToProcess + openReferralWd > 0 ? (
        <Link
          to={ADMIN_ROUTES.payouts}
          className="admin-card mb-6 flex items-center justify-between p-4 transition hover:border-[var(--admin-border-strong)]"
        >
          <div>
            <p className="admin-eyebrow mb-1">Action requise</p>
            <p className="font-serif text-lg italic">
              {payoutsToProcess + openReferralWd} retrait
              {(payoutsToProcess + openReferralWd) > 1 ? 's' : ''} à traiter
            </p>
          </div>
          <span className="admin-btn-primary">Retraits</span>
        </Link>
      ) : null}

      <p className="admin-eyebrow mb-3">INVITER</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <AdminKpiCard label="Crédits vendus" value={data.creditsSold} accent="gold" />
        <AdminKpiCard label="Crédits consommés" value={data.creditsConsumed} />
        <AdminKpiCard
          label="Soldes wallets"
          value={data.creditsInWallets ?? '—'}
          accent="amber"
        />
        <AdminKpiCard label="Invitations distribuées" value={data.invitationsDistributed} />
        <AdminKpiCard label="Événements actifs" value={data.eventsActive} accent="emerald" />
      </div>

      <p className="admin-eyebrow mt-10 mb-3">Établissements / VENDRE</p>
      {proOverview === undefined ? (
        <p className="text-sm text-[var(--admin-muted)]">Chargement…</p>
      ) : proError || !proOverview ? (
        <p className="text-sm text-rose-300">{proError ?? 'Données indisponibles.'}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Link to={ADMIN_ROUTES.professionalApplications}>
            <AdminKpiCard label="Dossiers en attente" value={proOverview.professionalsPending} accent="amber" />
          </Link>
          <AdminKpiCard
            label="Professionnels actifs"
            value={proOverview.professionalsApproved}
            accent="emerald"
          />
          <Link to={ADMIN_ROUTES.venues}>
            <AdminKpiCard
              label="Lieux publiés"
              value={proOverview.venuesPublished}
              accent="emerald"
            />
          </Link>
          <AdminKpiCard label="Lieux non publiés" value={proOverview.venuesUnpublished} />
          <Link to={ADMIN_ROUTES.financeOverview}>
            <AdminKpiCard
              label="CA lieux 30 j"
              value={financeOverview ? fmtMoney(financeOverview.grossFcfa) : '—'}
              accent="gold"
            />
          </Link>
        </div>
      )}

      <p className="admin-eyebrow mt-10 mb-3">Scanner</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminKpiCard
          label="Sièges scanner sécu"
          value={data.scannerSecuritySeats ?? '—'}
        />
        <AdminKpiCard
          label="Sièges FALCON"
          value={data.scannerFalconSeats ?? '—'}
          accent="gold"
        />
        <Link to={ADMIN_ROUTES.events}>
          <AdminKpiCard
            label="Sièges scanner"
            value={`SEC ${OFFICIAL_SCANNER_SEATS.security.fcfa.toLocaleString('fr-FR')} · FAL ${OFFICIAL_SCANNER_SEATS.falcon.fcfa.toLocaleString('fr-FR')}`}
          />
        </Link>
        <AdminKpiCard label="Événements" value={data.eventsTotal} />
      </div>

      <p className="admin-eyebrow mt-10 mb-3">Parrainage INV-PAR</p>
      {referral === undefined ? (
        <p className="text-sm text-[var(--admin-muted)]">Chargement…</p>
      ) : !referral ? (
        <p className="text-sm text-[var(--admin-muted)]">Parrainage indisponible.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link to={ADMIN_ROUTES.referralApplications}>
            <AdminKpiCard label="Candidatures" value={referral.pendingApplications} accent="amber" />
          </Link>
          <AdminKpiCard label="Partenaires actifs" value={referral.activePartners} accent="emerald" />
          <AdminKpiCard
            label="Commissions dispo"
            value={fmtMoney(referral.commissionsAvailableFcfa)}
            accent="gold"
          />
          <AdminKpiCard label="Retraits ouverts" value={referral.withdrawalsOpen} accent="rose" />
        </div>
      )}

      <p className="admin-eyebrow mt-10 mb-3">Finances (30 j)</p>
      {financeOverview === undefined ? (
        <p className="text-sm text-[var(--admin-muted)]">Chargement…</p>
      ) : financeError || !financeOverview ? (
        <p className="text-sm text-rose-300">{financeError ?? 'Données indisponibles.'}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <AdminKpiCard label="Ventes" value={financeOverview.volume} accent="gold" />
          <AdminKpiCard label="Chiffre d'affaires" value={fmtMoney(financeOverview.grossFcfa)} accent="amber" />
          <AdminKpiCard
            label="Commissions INVORA"
            value={fmtMoney(financeOverview.commissionFcfa)}
            accent="emerald"
          />
          <AdminKpiCard label="Frais PayTech connus" value={fmtMoney(financeOverview.paytechFeeFcfa)} />
          <AdminKpiCard label="En attente" value={financeOverview.pendingCount} accent="amber" />
          <AdminKpiCard label="Échouées" value={financeOverview.failedCount} accent="rose" />
        </div>
      )}
      <Link
        to={ADMIN_ROUTES.financeOverview}
        className="mt-3 inline-block text-xs text-[var(--admin-muted)] underline underline-offset-2"
      >
        Voir le détail financier →
      </Link>

      <p className="admin-eyebrow mt-10 mb-3">Activité 30 jours</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Inscriptions</p>
          <AdminBarChart data={usersChart} color="#c4a574" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Événements créés</p>
          <AdminBarChart data={eventsChart} color="#fafafa" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Paiements crédits réussis</p>
          <AdminBarChart data={paymentsChart} color="#34d399" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Crédits vendus</p>
          <AdminBarChart data={creditsChart} color="#fbbf24" empty="Aucun crédit vendu sur 30 jours" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">CA lieux (brut)</p>
          <AdminMoneyChart data={revenueChart} field="grossFcfa" color="#c4a574" />
        </AdminPanel>
        <AdminPanel>
          <p className="admin-eyebrow mb-4">Répartition</p>
          <AdminSplitChart
            slices={[
              { label: 'Crédits en wallets', value: data.creditsInWallets ?? 0, color: '#c4a574' },
              { label: 'Crédits consommés', value: data.creditsConsumed, color: '#fafafa' },
            ]}
            empty="Pas encore de mouvement crédits"
          />
          {financeOverview ? (
            <div className="mt-6">
              <AdminSplitChart
                slices={[
                  { label: 'Dû lieux', value: financeOverview.amountDueProfessionalsFcfa, color: '#34d399' },
                  { label: 'INVORA (net)', value: financeOverview.netInvoraRevenueFcfa, color: '#c4a574' },
                  { label: 'PayTech connu', value: financeOverview.paytechFeeFcfa, color: '#f59e0b' },
                ]}
                empty="Pas encore de règlement lieu"
              />
            </div>
          ) : null}
        </AdminPanel>
      </div>

      <p className="admin-eyebrow mt-10 mb-3">Plateforme</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminKpiCard label="Utilisateurs" value={data.usersTotal} accent="gold" />
        <AdminKpiCard label="Événements terminés" value={data.eventsEnded} />
        <AdminKpiCard label="Paiements réussis" value={data.paymentsSuccess} accent="emerald" />
        <AdminKpiCard label="SMS envoyés" value={data.smsSent} />
      </div>
    </div>
  );
}
