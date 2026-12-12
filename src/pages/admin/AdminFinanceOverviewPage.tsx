import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AdminMoneyChart,
  AdminSplitChart,
  fillDailyMoney,
} from '@/components/admin/AdminCharts';
import { AdminKpiCard, AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi';
import { ADMIN_ROUTES } from '@/lib/constants';
import {
  financeService,
  type AdminFinanceFilters,
  type AdminFinanceOverview,
  type OrganizerFinanceFilterOption,
} from '@/services/finance.service';

const PERIOD_PRESETS = [
  { label: '7 jours', days: 7 },
  { label: '30 jours', days: 30 },
  { label: '90 jours', days: 90 },
] as const;

function fmt(n: number) {
  return `${n.toLocaleString('fr-FR')} FCFA`;
}

export default function AdminFinanceOverviewPage() {
  const [days, setDays] = useState(30);
  const [organizerId, setOrganizerId] = useState('');
  const [status, setStatus] = useState<'' | 'paid' | 'refunded'>('');
  const [organizers, setOrganizers] = useState<OrganizerFinanceFilterOption[]>([]);
  const [overview, setOverview] = useState<AdminFinanceOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    void financeService.adminOrganizerFilterOptions().then(setOrganizers).catch(() => setOrganizers([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(false);
    const from = new Date(Date.now() - days * 86_400_000).toISOString();
    const filters: AdminFinanceFilters = {
      from,
      organizerId: organizerId || undefined,
      status: status || undefined,
    };
    financeService
      .adminOverview(filters)
      .then(setOverview)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [days, organizerId, status]);

  const series = fillDailyMoney(overview?.series, days);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Argent"
        title="Finances"
        subtitle="Ventes réglées, commissions INVORA et frais de paiement. Les frais de paiement sont à la charge d’INVORA."
        actions={
          <Link to={ADMIN_ROUTES.transactions} className="admin-btn-ghost">
            Transactions
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="flex gap-2">
          {PERIOD_PRESETS.map((p) => (
            <button
              key={p.days}
              type="button"
              onClick={() => setDays(p.days)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                days === p.days
                  ? 'border-white/40 bg-white/10'
                  : 'border-white/10 text-zinc-400'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <select
          value={organizerId}
          onChange={(e) => setOrganizerId(e.target.value)}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
        >
          <option value="">Tous les professionnels</option>
          {organizers.map((o) => (
            <option key={o.organizerId} value={o.organizerId}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as '' | 'paid' | 'refunded')}
          className="rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
        >
          <option value="">Payées + remboursées</option>
          <option value="paid">Payées uniquement</option>
          <option value="refunded">Remboursées uniquement</option>
        </select>
      </div>

      {loading && <p className="text-sm text-zinc-400">Chargement…</p>}
      {error && <p className="text-sm text-rose-400">Impossible de charger les données financières.</p>}

      {!loading && !error && overview && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <AdminKpiCard label="Volume (ventes payées)" value={overview.volume} accent="violet" />
            <AdminKpiCard label="Chiffre d'affaires brut" value={fmt(overview.grossFcfa)} accent="amber" />
            <AdminKpiCard label="Commissions INVORA" value={fmt(overview.commissionFcfa)} accent="emerald" />
            <AdminKpiCard label="Frais Bictorys connus" value={fmt(overview.paytechFeeFcfa)} />
            <AdminKpiCard label="Revenu net INVORA" value={fmt(overview.netInvoraRevenueFcfa)} accent="emerald" />
            <AdminKpiCard label="Dû aux professionnels" value={fmt(overview.amountDueProfessionalsFcfa)} accent="amber" />
            <AdminKpiCard label="Remboursements" value={`${overview.refundedCount} · ${fmt(overview.refundedFcfa)}`} accent="rose" />
            <AdminKpiCard label="En attente / échouées" value={`${overview.pendingCount} / ${overview.failedCount}`} accent="rose" />
          </div>

          <div className="mb-6 grid gap-4 lg:grid-cols-2">
            <AdminPanel>
              <p className="admin-eyebrow mb-4">Encaissements brut</p>
              <AdminMoneyChart data={series} field="grossFcfa" color="#c4a574" />
            </AdminPanel>
            <AdminPanel>
              <p className="admin-eyebrow mb-4">Commission INVORA</p>
              <AdminMoneyChart data={series} field="commissionFcfa" color="#34d399" />
            </AdminPanel>
            <AdminPanel>
              <p className="admin-eyebrow mb-4">Répartition de l’encaissement</p>
              <AdminSplitChart
                slices={[
                  { label: 'Dû aux lieux', value: overview.amountDueProfessionalsFcfa, color: '#34d399' },
                  { label: 'INVORA net', value: overview.netInvoraRevenueFcfa, color: '#c4a574' },
                  { label: 'Bictorys connu', value: overview.paytechFeeFcfa, color: '#f59e0b' },
                ]}
              />
            </AdminPanel>
            <AdminPanel>
              <p className="admin-eyebrow mb-4">Volume de ventes</p>
              <AdminMoneyChart data={series} field="volume" color="#fafafa" empty="Aucune vente sur la période" />
            </AdminPanel>
          </div>

          <AdminPanel>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Le revenu net INVORA correspond à la commission collectée diminuée des frais Bictorys
              réellement connus. Aucun frais prestataire n&apos;est jamais estimé : tant
              qu&apos;un règlement n&apos;a pas de frais confirmé, il est exclu de « Frais Bictorys connus ».
              Parrainage = crédits uniquement, pas de coupe sur le billet.
            </p>
          </AdminPanel>
        </>
      )}
    </div>
  );
}
