import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/lovable/PageHeader';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { usePaytechCreditAdminDashboard } from '@/hooks/useInvoraCredits';
import { formatFcfa } from '@/services/credit-purchase.service';

function Metric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 text-center">
      <p className={`text-2xl font-semibold ${accent ? 'text-amber-400' : ''}`}>{value}</p>
      <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">{label}</p>
    </div>
  );
}

export default function AdminCreditsPaymentsPage() {
  const { data, isLoading, error } = usePaytechCreditAdminDashboard();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-8">
      <PageHeader
        eyebrow="Admin INVORA"
        title="Paiements crédits PayTech"
        subtitle="Achats de crédits V1 INVITER — Wave, Orange Money, carte"
      />

      <Link to={LOVABLE_ROUTES.accueil} className="text-sm text-muted-foreground underline">
        Retour accueil
      </Link>

      {isLoading ? (
        <Loader2 className="size-6 animate-spin mx-auto text-muted-foreground" />
      ) : error || !data ? (
        <p className="text-sm text-muted-foreground">
          Statistiques indisponibles ou accès réservé aux administrateurs.
        </p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Aujourd&apos;hui
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <Metric label="Paiements" value={data.paymentsToday} />
              <Metric label="Chiffre d'affaires" value={formatFcfa(data.revenueTodayFcfa)} accent />
              <Metric label="Crédits vendus" value={data.creditsSoldToday} />
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Ce mois
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <Metric label="Paiements" value={data.paymentsMonth} />
              <Metric label="Chiffre d'affaires" value={formatFcfa(data.revenueMonthFcfa)} accent />
              <Metric label="Crédits vendus" value={data.creditsSoldMonth} />
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              Transactions (mois)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <Metric label="Réussies" value={data.successfulMonth} accent />
              <Metric label="Échouées" value={data.failedMonth} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
