import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Building2,
  CalendarCheck2,
  CalendarX2,
  Coins,
  CreditCard,
  Handshake,
  Headphones,
  Mail,
  MessageSquare,
  Users,
  UserSquare2,
  Wallet,
} from 'lucide-react';
import { AdminCountRows, AdminError, AdminLoading } from '@/components/admin/AdminUi';
import { RiskGauge, SectionHeader, SeverityPill, StatCard } from '@/components/admin/AdminWidgets';
import { SEVERITY, riskLevel, timeAgo } from '@/components/admin/adminAccessLabels';
import {
  useAdminConsoleCounters,
  useFraudCenter,
  useLiveFeed,
  usePlatformAdminDashboard,
} from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import { adminErrorMessage } from '@/services/platform-admin.service';

const fmt = (n: number | undefined) => (n == null ? '—' : n.toLocaleString('fr-FR'));

const FEED_LABEL: Record<string, string> = {
  signup: 'Inscription',
  event: 'Événement créé',
  scan: 'Scan',
  payment: 'Paiement',
  claim: 'Invitation récupérée',
  security: 'Sécurité',
};

/** Pilotage › À traiter : files d'attente, niveau de risque, activité et état de la plateforme. */
export default function AdminOverviewPage() {
  const counters = useAdminConsoleCounters();
  const dashboard = usePlatformAdminDashboard();
  const fraud = useFraudCenter(30);
  const feed = useLiveFeed();
  const c = counters.data;
  const d = dashboard.data;

  const topFraud = (fraud.data?.detectors ?? [])
    .filter((x) => x.count > 0)
    .sort((a, b) => SEVERITY[b.severity].weight - SEVERITY[a.severity].weight || b.count - a.count)
    .slice(0, 4);

  const queues = c
    ? [
        { label: 'Dossiers établissements', value: c.professionals.pending, icon: Building2, to: ADMIN_ROUTES.professionalApplications, hint: 'à valider' },
        { label: 'Retraits à traiter', value: c.payouts.todo, icon: Banknote, to: ADMIN_ROUTES.payouts, hint: 'organisateurs et partenaires' },
        { label: 'Réclamations ouvertes', value: c.support.open, icon: Headphones, to: ADMIN_ROUTES.support, hint: c.support.urgent ? `dont ${fmt(c.support.urgent)} urgente(s)` : 'sans réponse', urgent: c.support.urgent > 0 },
        { label: 'Paiements à vérifier', value: c.payments.anomalies + c.payments.pending, icon: CreditCard, to: ADMIN_ROUTES.payments, hint: `${fmt(c.payments.anomalies)} anomalie(s) · ${fmt(c.payments.pending)} en attente`, urgent: c.payments.anomalies > 0 },
        { label: 'Candidatures partenaires', value: c.referral.applicationsPending, icon: Handshake, to: ADMIN_ROUTES.referralApplications, hint: 'parrainage' },
        { label: 'Événements suspendus', value: c.events.suspended, icon: CalendarX2, to: ADMIN_ROUTES.events, hint: 'masqués du public' },
      ]
    : [];
  const pendingTotal = queues.reduce((s, q) => s + q.value, 0);

  return (
    <div className="space-y-8">
      {/* Ligne 1 : risque + files d'attente */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,380px)_1fr]">
        <section className="admin-card flex flex-col p-5">
          <SectionHeader title="Niveau de risque" hint="Analyse automatique des 30 derniers jours." />
          {fraud.isLoading ? (
            <AdminLoading label="Analyse…" />
          ) : fraud.error ? (
            <p className="text-sm text-rose-300">{adminErrorMessage(fraud.error)}</p>
          ) : fraud.data ? (
            <>
              <div className="flex items-center gap-5">
                <RiskGauge score={fraud.data.riskScore} size={116} />
                <div>
                  <p className="text-lg font-semibold" style={{ color: riskLevel(fraud.data.riskScore).color }}>
                    {riskLevel(fraud.data.riskScore).label}
                  </p>
                  <p className="mt-1 text-xs text-[var(--admin-muted)]">
                    {topFraud.length
                      ? `${String(fraud.data.detectors.filter((x) => x.count > 0).length)} contrôle(s) en alerte`
                      : 'Tous les contrôles sont au vert.'}
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {topFraud.map((x) => (
                  <li
                    key={x.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--admin-border)] bg-black/20 px-3 py-2"
                  >
                    <span className="min-w-0 truncate text-[13px] text-[var(--admin-fg)]">{x.label}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      <SeverityPill severity={x.severity} />
                      <span className="text-sm font-semibold tabular-nums text-[var(--admin-fg)]">{x.count}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link to={ADMIN_ROUTES.fraud} className="admin-btn-primary mt-4 self-start">
                <AlertTriangle className="size-4" />
                Ouvrir le centre anti-fraude
              </Link>
            </>
          ) : null}
        </section>

        <section>
          <SectionHeader
            title="À traiter"
            hint={
              c
                ? pendingTotal
                  ? `${fmt(pendingTotal)} élément(s) attendent une décision. Cliquez pour ouvrir la file.`
                  : 'Aucune file en attente.'
                : undefined
            }
          />
          {counters.isLoading ? (
            <AdminLoading label="Chargement des files d’attente…" />
          ) : counters.error ? (
            <AdminError message={adminErrorMessage(counters.error)} onRetry={() => void counters.refetch()} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {queues.map((q) => (
                <StatCard
                  key={q.label}
                  label={q.label}
                  value={fmt(q.value)}
                  hint={q.hint}
                  icon={q.icon}
                  to={q.to}
                  tone={q.value > 0 ? (q.urgent ? 'danger' : 'gold') : 'neutral'}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Ligne 2 : plateforme */}
      <section>
        <SectionHeader title="Plateforme" hint="Totaux depuis l’ouverture." actions={
          <Link to={ADMIN_ROUTES.stats} className="admin-btn-ghost">
            Statistiques détaillées <ArrowRight className="size-3.5" />
          </Link>
        } />
        {dashboard.isLoading ? (
          <AdminLoading />
        ) : dashboard.error ? (
          <AdminError message={adminErrorMessage(dashboard.error)} onRetry={() => void dashboard.refetch()} />
        ) : d ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatCard label="Utilisateurs" value={fmt(d.usersTotal)} icon={Users} to={ADMIN_ROUTES.users} />
            <StatCard label="Organisateurs" value={fmt(c?.organizers)} icon={UserSquare2} to={ADMIN_ROUTES.organizers} />
            <StatCard label="Événements actifs" value={fmt(d.eventsActive)} icon={CalendarCheck2} tone="success" hint={`${fmt(d.eventsTotal)} au total`} to={ADMIN_ROUTES.events} />
            <StatCard label="Invitations distribuées" value={fmt(d.invitationsDistributed)} icon={Mail} to={ADMIN_ROUTES.tickets} />
            <StatCard label="Crédits vendus" value={fmt(d.creditsSold)} icon={Coins} tone="gold" to={ADMIN_ROUTES.credits} />
            <StatCard label="Crédits consommés" value={fmt(d.creditsConsumed)} icon={Coins} />
            <StatCard label="Crédits en portefeuilles" value={fmt(d.creditsInWallets)} icon={Wallet} />
            <StatCard label="SMS envoyés" value={fmt(d.smsSent)} icon={MessageSquare} to={ADMIN_ROUTES.sms} />
          </div>
        ) : null}
      </section>

      {/* Ligne 3 : activité + répartitions */}
      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <section className="admin-card p-5">
          <SectionHeader
            title="Activité récente"
            hint="Mise à jour toutes les 15 secondes."
            actions={
              <Link to={ADMIN_ROUTES.liveFeed} className="admin-btn-ghost">
                Tout voir <ArrowRight className="size-3.5" />
              </Link>
            }
          />
          {feed.isLoading ? (
            <AdminLoading />
          ) : feed.error ? (
            <p className="text-sm text-rose-300">{adminErrorMessage(feed.error)}</p>
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {(feed.data ?? []).slice(0, 9).map((r, i) => (
                <li key={`${r.at}-${String(i)}`} className="flex items-center gap-3 py-2.5">
                  <span className="w-28 shrink-0 text-[11px] font-semibold uppercase tracking-wide text-[var(--admin-faint)]">
                    {FEED_LABEL[r.kind] ?? r.kind}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--admin-fg)]">{r.title}</span>
                  <span className="shrink-0 text-xs text-[var(--admin-muted)]">{timeAgo(r.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {c ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <section className="admin-card p-5">
              <SectionHeader title="Événements" />
              <AdminCountRows
                rows={[
                  { label: 'Actifs', value: c.events.active, tone: 'success' },
                  { label: 'Brouillons', value: c.events.draft },
                  { label: 'Terminés', value: c.events.ended, tone: 'info' },
                  { label: 'Suspendus', value: c.events.suspended, tone: 'danger' },
                ]}
              />
            </section>
            <section className="admin-card p-5">
              <SectionHeader title="Établissements" />
              <AdminCountRows
                rows={[
                  { label: 'Validés', value: c.professionals.approved, tone: 'success' },
                  { label: 'En attente', value: c.professionals.pending, tone: 'warning' },
                  { label: 'Suspendus', value: c.professionals.suspended, tone: 'danger' },
                  { label: 'Rejetés', value: c.professionals.rejected },
                ]}
              />
            </section>
            <section className="admin-card p-5 sm:col-span-2 xl:col-span-1 2xl:col-span-2">
              <SectionHeader title="Comptes" />
              <AdminCountRows
                rows={[
                  { label: 'Actifs', value: c.users.active, tone: 'success' },
                  { label: 'Suspendus', value: c.users.suspended, tone: 'danger' },
                ]}
              />
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
