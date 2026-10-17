import { Stat } from '@/components/lovable/Stat';
import type { OrganizerSalesSummary } from '@/services/finance.service';

const PLAN_LABEL = 'Présence gratuite — 0 F · rémunération sur transactions';

/** Répartition d'une vente : billet / frais visiteur / commission INVORA / frais PayTech / net lieu. */
export function ProfessionalPlanSummaryCard({ summary }: { summary: OrganizerSalesSummary }) {
  const fmt = (n: number) => n.toLocaleString('fr-FR');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 rounded-xl bg-surface-2 border border-border">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Formule professionnelle
          </p>
          <p className="text-sm font-medium mt-1">
            {PLAN_LABEL}
          </p>
        </div>
        <p className="font-serif italic text-lg">100 %</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Billets vendus" value={String(summary.billetCount)} />
        <Stat label="Pass vendus" value={String(summary.passCount)} />
        <Stat label="Ventes brutes" value={`${fmt(summary.grossSalesFcfa)} FCFA`} />
        <Stat label="Commission INVORA" value={`${fmt(summary.invoraCommissionTotalFcfa)} FCFA`} />
        <Stat label="Montant net" value={`${fmt(summary.netAmountFcfa)} FCFA`} />
        <Stat label="Remboursements" value={String(summary.refundedCount)} />
      </div>

      <div className="p-4 rounded-xl bg-surface border border-border space-y-2 text-sm">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">
          Combien me revient-il ?
        </p>
        <Row label="Prix billets (cumul)" value={`${fmt(summary.ticketPriceTotalFcfa)} FCFA`} />
        <Row label="Frais visiteur (cumul)" value={`${fmt(summary.visitorFeeTotalFcfa)} FCFA`} />
        <Row label="Commission INVORA" value={`${fmt(summary.invoraCommissionTotalFcfa)} FCFA`} />
        <Row
          label="Frais PayTech"
          value={
            summary.paytechFeeMissingCount > 0
              ? `${fmt(summary.paytechFeeTotalFcfa)} FCFA (${summary.paytechFeeMissingCount} vente${summary.paytechFeeMissingCount > 1 ? 's' : ''} en attente du montant réel)`
              : `${fmt(summary.paytechFeeTotalFcfa)} FCFA`
          }
        />
        <div className="h-px bg-border my-1" />
        <Row label="Montant net revenant au lieu" value={`${fmt(summary.netAmountFcfa)} FCFA`} highlight />
        <p className="text-xs text-muted-foreground pt-1">
          INVORA net = frais de service − frais PayTech (PayTech reste en mode test). Le lieu conserve 100 % du prix du billet.
        </p>
        {summary.refundedCount > 0 && (
          <>
            <div className="h-px bg-border my-1" />
            <Row
              label={`Remboursé (${summary.refundedCount} vente${summary.refundedCount > 1 ? 's' : ''}, exclu du net ci-dessus)`}
              value={`${fmt(summary.refundedAmountFcfa)} FCFA`}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className={highlight ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
      <span className={highlight ? 'font-semibold text-foreground' : ''}>{value}</span>
    </div>
  );
}
